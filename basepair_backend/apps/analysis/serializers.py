from rest_framework import serializers

from apps.registry.serializers import PipelineSerializer
from .models import Analysis, AnalysisStep, OutputFile


class OutputFileSerializer(serializers.ModelSerializer):
    class Meta:
        model = OutputFile
        fields = ['id', 'filename', 'storage_key', 'file_size', 'file_format', 'created_at']
        read_only_fields = ['id', 'created_at']


class AnalysisStepSerializer(serializers.ModelSerializer):
    module_name = serializers.CharField(source='pipeline_step.module.name', read_only=True)
    module_id = serializers.CharField(source='pipeline_step.module.id', read_only=True)

    class Meta:
        model = AnalysisStep
        fields = [
            'id', 'order', 'module_id', 'module_name', 'status',
            'started_at', 'completed_at', 'error_message',
        ]
        read_only_fields = ['id']


class AnalysisSerializer(serializers.ModelSerializer):
    steps = AnalysisStepSerializer(many=True, read_only=True)
    output_files = OutputFileSerializer(many=True, read_only=True)
    sample_ids = serializers.SerializerMethodField()
    pipeline_id = serializers.CharField(source='pipeline.id', read_only=True)
    pipeline_name = serializers.CharField(source='pipeline.name', read_only=True)

    class Meta:
        model = Analysis
        fields = [
            'id', 'pipeline_id', 'pipeline_name', 'status', 'progress',
            'sample_ids', 'steps', 'output_files',
            'temporal_workflow_id', 'error_message',
            'created_at', 'updated_at',
        ]
        read_only_fields = [
            'id', 'status', 'progress', 'steps', 'output_files',
            'temporal_workflow_id', 'error_message', 'created_at', 'updated_at',
        ]

    def get_sample_ids(self, obj):
        return obj.sample_ids


class AnalysisCreateSerializer(serializers.Serializer):
    pipeline_id = serializers.CharField()
    sample_ids = serializers.ListField(child=serializers.UUIDField(), min_length=1)
