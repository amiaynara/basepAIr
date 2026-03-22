import uuid
from django.db import models


class Sample(models.Model):
    STATUS_CHOICES = [
        ('uploading', 'Uploading'),
        ('ready', 'Ready'),
        ('processing', 'Processing'),
        ('error', 'Error'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=500)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='uploading')
    sample_type = models.CharField(max_length=100)
    organism = models.CharField(max_length=200, blank=True)
    genome_reference = models.CharField(max_length=100, blank=True)
    quality_score = models.FloatField(null=True, blank=True)
    notes = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return self.name

    @property
    def total_size(self):
        return self.files.aggregate(total=models.Sum('file_size'))['total'] or 0


class SampleFile(models.Model):
    sample = models.ForeignKey(Sample, on_delete=models.CASCADE, related_name='files')
    filename = models.CharField(max_length=500)
    storage_key = models.CharField(max_length=1000)
    file_size = models.BigIntegerField(default=0)
    file_format = models.CharField(max_length=50)
    is_primary = models.BooleanField(default=False)
    uploaded_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-uploaded_at']

    def __str__(self):
        return f'{self.sample.name} — {self.filename}'
