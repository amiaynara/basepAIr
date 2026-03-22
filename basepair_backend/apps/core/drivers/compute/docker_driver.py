import subprocess
import shlex

from ..base import ComputeDriver


class DockerDriver(ComputeDriver):
    """
    Provisions per-analysis Docker containers as compute nodes.
    The container runs the analysis_worker process listening on a
    Temporal task queue specific to the analysis.
    """

    def __init__(self, config: dict):
        self._image = config.get('docker_image', 'basepair-worker:local')
        self._network = config.get('network', 'bridge')

    def provision(self, analysis_id: str, config: dict) -> str:
        """
        Start a Docker container for the given analysis.
        Returns the container ID.
        The container is expected to run the analysis_worker.py bootstrap command.
        """
        container_name = f'basepair-analysis-{analysis_id}'
        cmd = [
            'docker', 'run', '-d',
            '--name', container_name,
            '--network', self._network,
            '--env', f'ANALYSIS_ID={analysis_id}',
            '--env', f'TEMPORAL_HOST={config.get("temporal_host", "temporal:7233")}',
            '--env', f'DJANGO_API_URL={config.get("django_api_url", "http://api:8000")}',
            '--env', f'STORAGE_ENDPOINT={config.get("storage_endpoint", "http://minio:9000")}',
            '--env', f'STORAGE_BUCKET={config.get("storage_bucket", "basepair")}',
            '--env', f'STORAGE_ACCESS_KEY={config.get("storage_access_key", "minioadmin")}',
            '--env', f'STORAGE_SECRET_KEY={config.get("storage_secret_key", "minioadmin")}',
            self._image,
            'python', 'workers/analysis_worker.py', analysis_id,
        ]
        result = subprocess.run(cmd, capture_output=True, text=True, check=True)
        return result.stdout.strip()

    def run_bootstrap(self, instance_id: str, script: str) -> None:
        """Execute a shell script inside a running container (blocking)."""
        cmd = ['docker', 'exec', instance_id, 'bash', '-c', script]
        subprocess.run(cmd, check=True)

    def terminate(self, instance_id: str) -> None:
        """Stop and remove the container."""
        subprocess.run(['docker', 'rm', '-f', instance_id], capture_output=True)

    def get_status(self, instance_id: str) -> str:
        result = subprocess.run(
            ['docker', 'inspect', '--format', '{{.State.Status}}', instance_id],
            capture_output=True, text=True,
        )
        if result.returncode != 0:
            return 'terminated'
        return result.stdout.strip()
