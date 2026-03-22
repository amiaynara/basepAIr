import boto3

from ..base import StorageDriver


class S3Driver(StorageDriver):
    def __init__(self, config: dict):
        self._bucket = config['bucket']
        self._region = config.get('region', 'us-east-1')
        session_kwargs = {}
        if config.get('access_key'):
            session_kwargs['aws_access_key_id'] = config['access_key']
            session_kwargs['aws_secret_access_key'] = config['secret_key']
        self._client = boto3.client('s3', region_name=self._region, **session_kwargs)

    def upload_file(self, local_path: str, key: str) -> str:
        self._client.upload_file(local_path, self._bucket, key)
        return f'https://{self._bucket}.s3.{self._region}.amazonaws.com/{key}'

    def download_file(self, key: str, local_path: str) -> None:
        self._client.download_file(self._bucket, key, local_path)

    def generate_presigned_url(self, key: str, expires: int = 3600) -> str:
        return self._client.generate_presigned_url(
            'get_object',
            Params={'Bucket': self._bucket, 'Key': key},
            ExpiresIn=expires,
        )

    def generate_presigned_upload_url(self, key: str, expires: int = 3600) -> str:
        return self._client.generate_presigned_url(
            'put_object',
            Params={'Bucket': self._bucket, 'Key': key},
            ExpiresIn=expires,
        )

    def delete_file(self, key: str) -> None:
        self._client.delete_object(Bucket=self._bucket, Key=key)
