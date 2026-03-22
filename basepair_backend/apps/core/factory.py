from django.conf import settings

from .drivers.base import StorageDriver, ComputeDriver, WorkflowDriver


def get_storage_driver(config: dict = None) -> StorageDriver:
    backend = getattr(settings, 'STORAGE_BACKEND', 'minio')
    cfg = config or getattr(settings, 'STORAGE_CONFIG', {})

    if backend == 'minio':
        from .drivers.storage.minio_driver import MinIODriver
        return MinIODriver(cfg)
    if backend == 's3':
        from .drivers.storage.s3_driver import S3Driver
        return S3Driver(cfg)
    raise ValueError(f'Unknown storage backend: {backend}')


def get_compute_driver(config: dict = None) -> ComputeDriver:
    backend = getattr(settings, 'COMPUTE_BACKEND', 'docker')
    cfg = config or getattr(settings, 'COMPUTE_CONFIG', {})

    if backend == 'docker':
        from .drivers.compute.docker_driver import DockerDriver
        return DockerDriver(cfg)
    if backend == 'ec2':
        from .drivers.compute.ec2_driver import EC2Driver
        return EC2Driver(cfg)
    raise ValueError(f'Unknown compute backend: {backend}')


def get_workflow_driver() -> WorkflowDriver:
    from .drivers.workflow.temporal_driver import TemporalDriver
    return TemporalDriver({
        'host': settings.TEMPORAL_HOST,
        'namespace': settings.TEMPORAL_NAMESPACE,
    })
