from rest_framework import viewsets, filters, status
from rest_framework.decorators import action
from rest_framework.permissions import AllowAny
from rest_framework.response import Response

from apps.registry.models import Pipeline, PipelineStep
from apps.samples.models import Sample
from .models import Analysis, AnalysisSample, AnalysisStep
from .serializers import AnalysisSerializer, AnalysisCreateSerializer


class AnalysisViewSet(viewsets.ModelViewSet):
    queryset = Analysis.objects.select_related('pipeline').prefetch_related(
        'steps__pipeline_step__module',
        'output_files',
        'analysis_samples__sample',
    ).all()
    permission_classes = [AllowAny]
    filter_backends = [filters.OrderingFilter]
    ordering = ['-created_at']
    http_method_names = ['get', 'post', 'head', 'options']

    def get_serializer_class(self):
        if self.action == 'create':
            return AnalysisCreateSerializer
        return AnalysisSerializer

    def create(self, request, *args, **kwargs):
        serializer = AnalysisCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        pipeline_id = serializer.validated_data['pipeline_id']
        sample_ids = serializer.validated_data['sample_ids']

        # Validate pipeline exists
        try:
            pipeline = Pipeline.objects.prefetch_related('steps__module').get(id=pipeline_id)
        except Pipeline.DoesNotExist:
            return Response({'detail': f'Pipeline {pipeline_id} not found'}, status=status.HTTP_400_BAD_REQUEST)

        # Validate samples exist
        samples = Sample.objects.filter(id__in=sample_ids)
        if samples.count() != len(sample_ids):
            return Response({'detail': 'One or more samples not found'}, status=status.HTTP_400_BAD_REQUEST)

        # Create Analysis + related records
        analysis = Analysis.objects.create(pipeline=pipeline, status='pending')

        for sample in samples:
            AnalysisSample.objects.create(analysis=analysis, sample=sample)

        # Create AnalysisStep records (one per PipelineStep)
        for pipeline_step in pipeline.steps.all():
            AnalysisStep.objects.create(
                analysis=analysis,
                pipeline_step=pipeline_step,
                order=pipeline_step.order,
                status='pending',
            )

        # Start Temporal workflow
        workflow_id = f'analysis-{analysis.id}'
        try:
            from apps.core.factory import get_workflow_driver
            driver = get_workflow_driver()
            run_id = driver.start_workflow(
                workflow_id=workflow_id,
                workflow_type='RunAnalysisWorkflow',
                payload={'analysis_id': str(analysis.id)},
            )
            analysis.temporal_workflow_id = workflow_id
            analysis.temporal_run_id = run_id
            analysis.save()
        except Exception as exc:
            # Don't fail the API call if Temporal is unavailable in local dev
            analysis.temporal_workflow_id = workflow_id
            analysis.save()

        return Response(AnalysisSerializer(analysis).data, status=status.HTTP_201_CREATED)

    @action(detail=True, methods=['post'])
    def cancel(self, request, pk=None):
        """Cancel a running analysis and terminate the compute node."""
        analysis = self.get_object()
        if analysis.status in ('completed', 'failed', 'cancelled'):
            return Response({'detail': f'Cannot cancel — analysis is {analysis.status}'}, status=status.HTTP_400_BAD_REQUEST)

        # Terminate Temporal workflow
        if analysis.temporal_workflow_id:
            try:
                from apps.core.factory import get_workflow_driver
                driver = get_workflow_driver()
                driver.terminate_workflow(analysis.temporal_workflow_id, reason='Cancelled by user')
            except Exception:
                pass  # best-effort

        # Terminate compute node
        if analysis.compute_instance_id:
            try:
                from apps.core.factory import get_compute_driver
                compute_driver = get_compute_driver()
                compute_driver.terminate(analysis.compute_instance_id)
            except Exception:
                pass

        analysis.status = 'cancelled'
        analysis.save()
        return Response(AnalysisSerializer(analysis).data)
