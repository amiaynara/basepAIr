from .base import *  # noqa

DEBUG = True

DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.postgresql',
        'NAME': config('DB_NAME', default='basepair'),
        'USER': config('DB_USER', default='basepair'),
        'PASSWORD': config('DB_PASSWORD', default='basepair'),
        'HOST': config('DB_HOST', default='localhost'),
        'PORT': config('DB_PORT', default='5432'),
    }
}

STORAGE_BACKEND = 'minio'
STORAGE_CONFIG = {
    'endpoint_url': config('MINIO_ENDPOINT', default='http://localhost:9000'),
    'bucket': config('MINIO_BUCKET', default='basepair'),
    'access_key': config('MINIO_ACCESS_KEY', default='minioadmin'),
    'secret_key': config('MINIO_SECRET_KEY', default='minioadmin'),
    'region': 'us-east-1',
}

COMPUTE_BACKEND = 'docker'
COMPUTE_CONFIG = {
    'docker_image': config('WORKER_DOCKER_IMAGE', default='basepair-worker:local'),
    'network': config('DOCKER_NETWORK', default='basepair_network'),
}
