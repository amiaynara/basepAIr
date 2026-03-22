import boto3
from botocore.client import Config

from ..base import StorageDriver


class MinIODriver(StorageDriver):
    def __init__(self, config: dict):
        self._bucket = config['bucket']
        self._client = boto3.client(
            's3',
            endpoint_url=config['endpoint_url'],
            aws_access_key_id=config['access_key'],
            aws_secret_access_key=config['secret_key'],
            region_name=config.get('region', 'us-east-1'),
            config=Config(signature_version='s3v4'),
        )
        self._ensure_bucket()

    def _ensure_bucket(self) -> None:
        try:
            self._client.head_bucket(Bucket=self._bucket)
        except Exception:
            self._client.create_bucket(Bucket=self._bucket)

    def upload_file(self, local_path: str, key: str) -> str:
        self._client.upload_file(local_path, self._bucket, key)
        return self.generate_presigned_url(key)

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
