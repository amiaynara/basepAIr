from abc import ABC, abstractmethod


class StorageDriver(ABC):
    @abstractmethod
    def upload_file(self, local_path: str, key: str) -> str:
        """Upload local file to storage. Returns public/presigned URL."""

    @abstractmethod
    def download_file(self, key: str, local_path: str) -> None:
        """Download object from storage to local path."""

    @abstractmethod
    def generate_presigned_url(self, key: str, expires: int = 3600) -> str:
        """Generate a presigned download URL valid for `expires` seconds."""

    @abstractmethod
    def generate_presigned_upload_url(self, key: str, expires: int = 3600) -> str:
        """Generate a presigned PUT URL for direct client uploads."""

    @abstractmethod
    def delete_file(self, key: str) -> None:
        """Delete object from storage."""


class ComputeDriver(ABC):
    @abstractmethod
    def provision(self, analysis_id: str, config: dict) -> str:
        """Provision a compute node. Returns instance_id."""

    @abstractmethod
    def run_bootstrap(self, instance_id: str, script: str) -> None:
        """Run a bootstrap script on the compute node (blocking until done)."""

    @abstractmethod
    def terminate(self, instance_id: str) -> None:
        """Terminate/remove the compute node."""

    @abstractmethod
    def get_status(self, instance_id: str) -> str:
        """Return current status of compute node: pending/running/terminated."""


class WorkflowDriver(ABC):
    @abstractmethod
    def start_workflow(self, workflow_id: str, workflow_type: str, payload: dict) -> str:
        """Start a Temporal workflow. Returns run_id."""

    @abstractmethod
    def terminate_workflow(self, workflow_id: str, reason: str = '') -> None:
        """Terminate a running workflow."""

    @abstractmethod
    def get_status(self, workflow_id: str) -> dict:
        """Return workflow status dict with keys: status, result, error."""
