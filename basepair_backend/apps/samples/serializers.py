from rest_framework import serializers

from .models import Sample, SampleFile


class SampleFileSerializer(serializers.ModelSerializer):
    class Meta:
        model = SampleFile
        fields = ['id', 'filename', 'storage_key', 'file_size', 'file_format', 'is_primary', 'uploaded_at']
        read_only_fields = ['id', 'uploaded_at']


class SampleSerializer(serializers.ModelSerializer):
    files = SampleFileSerializer(many=True, read_only=True)
    total_size = serializers.SerializerMethodField()

    class Meta:
        model = Sample
        fields = [
            'id', 'name', 'status', 'sample_type', 'organism', 'genome_reference',
            'quality_score', 'notes', 'files', 'total_size', 'created_at', 'updated_at',
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']

    def get_total_size(self, obj):
        return obj.total_size


class SampleCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Sample
        fields = ['name', 'sample_type', 'organism', 'genome_reference', 'notes']
