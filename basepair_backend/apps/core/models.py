from django.db import models


class HostConfig(models.Model):
    MODE_CHOICES = [('local', 'Local'), ('cloud', 'Cloud')]
    STORAGE_CHOICES = [('minio', 'MinIO'), ('s3', 'AWS S3')]
    COMPUTE_CHOICES = [('docker', 'Docker'), ('ec2', 'AWS EC2')]

    name = models.CharField(max_length=100, unique=True)
    mode = models.CharField(max_length=10, choices=MODE_CHOICES)
    storage_backend = models.CharField(max_length=20, choices=STORAGE_CHOICES)
    compute_backend = models.CharField(max_length=20, choices=COMPUTE_CHOICES)
    storage_config = models.JSONField(default=dict)
    compute_config = models.JSONField(default=dict)
    temporal_config = models.JSONField(default=dict)
    is_active = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = 'Host Configuration'

    def __str__(self):
        return f'{self.name} ({self.mode})'

    def save(self, *args, **kwargs):
        if self.is_active:
            HostConfig.objects.exclude(pk=self.pk).update(is_active=False)
        super().save(*args, **kwargs)
