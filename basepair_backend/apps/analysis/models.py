import uuid
from django.db import models

from apps.registry.models import Pipeline, PipelineStep
from apps.samples.models import Sample


STATUS_CHOICES = [
    ('pending', 'Pending'),
    ('running', 'Running'),
    ('completed', 'Completed'),
    ('failed', 'Failed'),
    ('cancelled', 'Cancelled'),
]


class Analysis(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    pipeline = models.ForeignKey(Pipeline, on_delete=models.PROTECT, related_name='analyses')
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    progress = models.IntegerField(default=0)
    temporal_workflow_id = models.CharField(max_length=500, blank=True)
    temporal_run_id = models.CharField(max_length=500, blank=True)
    compute_instance_id = models.CharField(max_length=500, blank=True)
    error_message = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']
        verbose_name_plural = 'analyses'

    def __str__(self):
        return f'Analysis {self.id} — {self.pipeline.name} ({self.status})'

    @property
    def sample_ids(self):
        return [str(s.sample_id) for s in self.analysis_samples.all()]


class AnalysisSample(models.Model):
    analysis = models.ForeignKey(Analysis, on_delete=models.CASCADE, related_name='analysis_samples')
    sample = models.ForeignKey(Sample, on_delete=models.PROTECT)

    class Meta:
        unique_together = [('analysis', 'sample')]

    def __str__(self):
        return f'{self.analysis_id} — {self.sample.name}'


class AnalysisStep(models.Model):
    analysis = models.ForeignKey(Analysis, on_delete=models.CASCADE, related_name='steps')
    pipeline_step = models.ForeignKey(PipelineStep, on_delete=models.PROTECT)
    order = models.IntegerField()
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    started_at = models.DateTimeField(null=True, blank=True)
    completed_at = models.DateTimeField(null=True, blank=True)
    error_message = models.TextField(blank=True)
    log_output = models.TextField(blank=True)

    class Meta:
        ordering = ['order']
        unique_together = [('analysis', 'order')]

    def __str__(self):
        return f'Step {self.order} ({self.pipeline_step.module.name}) — {self.status}'


class OutputFile(models.Model):
    analysis = models.ForeignKey(Analysis, on_delete=models.CASCADE, related_name='output_files')
    analysis_step = models.ForeignKey(AnalysisStep, on_delete=models.SET_NULL, null=True, blank=True)
    filename = models.CharField(max_length=500)
    storage_key = models.CharField(max_length=1000)
    file_size = models.BigIntegerField(default=0)
    file_format = models.CharField(max_length=50)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['created_at']

    def __str__(self):
        return f'{self.filename} ({self.file_format})'
