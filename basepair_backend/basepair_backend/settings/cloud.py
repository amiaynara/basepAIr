from .base import *  # noqa

DEBUG = False

DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.postgresql',
        'NAME': config('DB_NAME'),
        'USER': config('DB_USER'),
        'PASSWORD': config('DB_PASSWORD'),
        'HOST': config('DB_HOST'),
        'PORT': config('DB_PORT', default='5432'),
    }
}

STORAGE_BACKEND = 's3'
STORAGE_CONFIG = {
    'bucket': config('S3_BUCKET'),
    'region': config('AWS_REGION', default='us-east-1'),
    'access_key': config('AWS_ACCESS_KEY_ID', default=''),
    'secret_key': config('AWS_SECRET_ACCESS_KEY', default=''),
}

COMPUTE_BACKEND = 'ec2'
COMPUTE_CONFIG = {
    'ami_id': config('WORKER_AMI_ID'),
    'instance_type': config('WORKER_INSTANCE_TYPE', default='t3.xlarge'),
    'subnet_id': config('WORKER_SUBNET_ID'),
    'security_group_id': config('WORKER_SECURITY_GROUP_ID'),
    'iam_instance_profile': config('WORKER_IAM_PROFILE'),
    'key_name': config('WORKER_KEY_NAME', default=''),
}

CORS_ALLOW_ALL_ORIGINS = False
