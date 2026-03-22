from rest_framework import serializers

from .models import Module, ModuleParameter, Pipeline, PipelineStep


class ModuleParameterSerializer(serializers.ModelSerializer):
    class Meta:
        model = ModuleParameter
        fields = ['name', 'type', 'default', 'description', 'options']


class ModuleSerializer(serializers.ModelSerializer):
    parameters = ModuleParameterSerializer(many=True, read_only=True)
    resources = serializers.SerializerMethodField()
    used_in_pipeline_ids = serializers.SerializerMethodField()

    class Meta:
        model = Module
        fields = [
            'id', 'name', 'version', 'tool_name', 'description', 'category',
            'input_formats', 'output_formats', 'parameters', 'resources',
            'used_in_pipeline_ids', 'created_at', 'updated_at',
        ]

    def get_resources(self, obj):
        return obj.resources

    def get_used_in_pipeline_ids(self, obj):
        return obj.used_in_pipeline_ids


class PipelineStepSerializer(serializers.ModelSerializer):
    module_id = serializers.CharField(source='module.id')
    module_name = serializers.CharField(source='module.name')

    class Meta:
        model = PipelineStep
        fields = ['order', 'module_id', 'module_name', 'description', 'parameter_overrides']


class PipelineSerializer(serializers.ModelSerializer):
    steps = PipelineStepSerializer(many=True, read_only=True)
    resources = serializers.SerializerMethodField()

    class Meta:
        model = Pipeline
        fields = [
            'id', 'name', 'version', 'description', 'genome_references',
            'input_sample_types', 'estimated_runtime_minutes', 'resources',
            'steps', 'maintainer', 'created_at', 'updated_at',
        ]

    def get_resources(self, obj):
        return obj.resources
