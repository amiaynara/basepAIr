from django.db import models


class Module(models.Model):
    CATEGORY_CHOICES = [
        ('alignment', 'Alignment'),
        ('variant-calling', 'Variant Calling'),
        ('qc', 'Quality Control'),
        ('annotation', 'Annotation'),
        ('other', 'Other'),
    ]

    id = models.CharField(max_length=100, primary_key=True)
    name = models.CharField(max_length=200)
    version = models.CharField(max_length=50)
    tool_name = models.CharField(max_length=200)
    description = models.TextField()
    category = models.CharField(max_length=50, choices=CATEGORY_CHOICES, default='other')
    input_formats = models.JSONField(default=list)
    output_formats = models.JSONField(default=list)
    command_template = models.TextField()
    docker_image = models.CharField(max_length=500)
    resources_vcpus = models.IntegerField(default=1)
    resources_memory_gb = models.IntegerField(default=4)
    resources_typical_runtime_minutes = models.IntegerField(default=30)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['name']

    def __str__(self):
        return f'{self.name} v{self.version}'

    @property
    def used_in_pipeline_ids(self):
        return list(
            self.pipeline_steps.values_list('pipeline_id', flat=True).distinct()
        )

    @property
    def resources(self):
        return {
            'vcpus': self.resources_vcpus,
            'memory_gb': self.resources_memory_gb,
            'typical_runtime_minutes': self.resources_typical_runtime_minutes,
        }


class ModuleParameter(models.Model):
    TYPE_CHOICES = [
        ('string', 'String'),
        ('number', 'Number'),
        ('boolean', 'Boolean'),
        ('select', 'Select'),
    ]

    module = models.ForeignKey(Module, on_delete=models.CASCADE, related_name='parameters')
    name = models.CharField(max_length=100)
    type = models.CharField(max_length=20, choices=TYPE_CHOICES)
    default = models.JSONField()
    description = models.TextField(blank=True)
    options = models.JSONField(null=True, blank=True)

    class Meta:
        ordering = ['name']
        unique_together = [('module', 'name')]

    def __str__(self):
        return f'{self.module.name} — {self.name}'


class Pipeline(models.Model):
    id = models.CharField(max_length=100, primary_key=True)
    name = models.CharField(max_length=200)
    version = models.CharField(max_length=50)
    description = models.TextField()
    genome_references = models.JSONField(default=list)
    input_sample_types = models.JSONField(default=list)
    estimated_runtime_minutes = models.IntegerField(default=0)
    resources_vcpus = models.IntegerField(default=1)
    resources_memory_gb = models.IntegerField(default=4)
    resources_storage_gb = models.IntegerField(default=50)
    maintainer = models.CharField(max_length=200, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['name']

    def __str__(self):
        return f'{self.name} v{self.version}'

    @property
    def resources(self):
        return {
            'vcpus': self.resources_vcpus,
            'memory_gb': self.resources_memory_gb,
            'storage_gb': self.resources_storage_gb,
        }


class PipelineStep(models.Model):
    pipeline = models.ForeignKey(Pipeline, on_delete=models.CASCADE, related_name='steps')
    order = models.IntegerField()
    module = models.ForeignKey(Module, on_delete=models.PROTECT, related_name='pipeline_steps')
    description = models.TextField(blank=True)
    parameter_overrides = models.JSONField(default=dict)

    class Meta:
        ordering = ['order']
        unique_together = [('pipeline', 'order')]

    def __str__(self):
        return f'{self.pipeline.name} — Step {self.order}: {self.module.name}'
