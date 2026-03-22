import uuid
from rest_framework import viewsets, filters, status
from rest_framework.decorators import action
from rest_framework.permissions import AllowAny
from rest_framework.response import Response

from apps.core.factory import get_storage_driver
from .models import Sample, SampleFile
from .serializers import SampleSerializer, SampleCreateSerializer


class SampleViewSet(viewsets.ModelViewSet):
    queryset = Sample.objects.prefetch_related('files').all()
    permission_classes = [AllowAny]
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['name', 'sample_type', 'organism', 'genome_reference']
    ordering_fields = ['name', 'created_at', 'updated_at', 'status']
    ordering = ['-created_at']

    def get_serializer_class(self):
        if self.action == 'create':
            return SampleCreateSerializer
        return SampleSerializer

    def perform_create(self, serializer):
        serializer.save(status='uploading')

    @action(detail=True, methods=['post'], url_path='upload')
    def upload(self, request, pk=None):
        """Return a presigned URL for direct client upload to storage."""
        sample = self.get_object()
        filename = request.data.get('filename')
        file_size = request.data.get('file_size', 0)
        file_format = request.data.get('file_format', 'FASTQ')

        if not filename:
            return Response({'detail': 'filename is required'}, status=status.HTTP_400_BAD_REQUEST)

        storage_key = f'samples/{sample.id}/{uuid.uuid4().hex}/{filename}'
        driver = get_storage_driver()
        upload_url = driver.generate_presigned_upload_url(storage_key, expires=3600)

        # Pre-create the SampleFile record (status confirmed on completion)
        sample_file = SampleFile.objects.create(
            sample=sample,
            filename=filename,
            storage_key=storage_key,
            file_size=file_size,
            file_format=file_format,
        )

        return Response({
            'upload_url': upload_url,
            'storage_key': storage_key,
            'file_id': sample_file.id,
        })

    @action(detail=True, methods=['post'], url_path='upload/confirm')
    def upload_confirm(self, request, pk=None):
        """Mark upload as complete and set sample status to ready."""
        sample = self.get_object()
        storage_key = request.data.get('storage_key')

        if not storage_key:
            return Response({'detail': 'storage_key is required'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            sample_file = sample.files.get(storage_key=storage_key)
        except SampleFile.DoesNotExist:
            return Response({'detail': 'File record not found'}, status=status.HTTP_404_NOT_FOUND)

        file_size = request.data.get('file_size')
        if file_size:
            sample_file.file_size = file_size
            sample_file.save()

        # Mark sample ready if all files are uploaded
        sample.status = 'ready'
        sample.save()

        return Response(SampleSerializer(sample).data)
