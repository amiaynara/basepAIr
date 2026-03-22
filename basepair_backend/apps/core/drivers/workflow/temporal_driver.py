import asyncio
from temporalio.client import Client

from ..base import WorkflowDriver


class TemporalDriver(WorkflowDriver):
    def __init__(self, config: dict):
        self._host = config.get('host', 'localhost:7233')
        self._namespace = config.get('namespace', 'default')
        self._tls_config = config.get('tls_config')

    def _run(self, coro):
        """Run an async coroutine from sync context."""
        try:
            loop = asyncio.get_event_loop()
            if loop.is_running():
                import concurrent.futures
                with concurrent.futures.ThreadPoolExecutor() as pool:
                    future = pool.submit(asyncio.run, coro)
                    return future.result()
            return loop.run_until_complete(coro)
        except RuntimeError:
            return asyncio.run(coro)

    async def _get_client(self) -> Client:
        return await Client.connect(self._host, namespace=self._namespace)

    def start_workflow(self, workflow_id: str, workflow_type: str, payload: dict) -> str:
        async def _start():
            client = await self._get_client()
            # Import here to avoid circular imports at module level
            from apps.analysis.workflows import RunAnalysisWorkflow
            handle = await client.start_workflow(
                RunAnalysisWorkflow.run,
                args=[payload.get('analysis_id')],
                id=workflow_id,
                task_queue='meta-worker',
            )
            return handle.run_id
        return self._run(_start())

    def terminate_workflow(self, workflow_id: str, reason: str = '') -> None:
        async def _terminate():
            client = await self._get_client()
            handle = client.get_workflow_handle(workflow_id)
            await handle.terminate(reason=reason or 'Cancelled by user')
        self._run(_terminate())

    def get_status(self, workflow_id: str) -> dict:
        async def _status():
            client = await self._get_client()
            handle = client.get_workflow_handle(workflow_id)
            desc = await handle.describe()
            return {
                'status': str(desc.status.name).lower(),
                'workflow_id': workflow_id,
                'run_id': desc.run_id,
            }
        try:
            return self._run(_status())
        except Exception as e:
            return {'status': 'unknown', 'error': str(e)}
