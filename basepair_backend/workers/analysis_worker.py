"""
ANALYSIS-Worker — per-analysis ephemeral Temporal worker.
Bootstrapped on the provisioned compute node (Docker container or EC2 instance).
Listens on queue: analysis-worker-<analysis_id>

The META-Worker provisions the compute node and passes analysis_id as an argument.
This worker registers only the execute_module_step activity and self-terminates
when the workflow completes.

Run with:
    python workers/analysis_worker.py <analysis_id>
"""
import asyncio
import logging
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'basepair_backend.settings.local')

import django
django.setup()

from django.conf import settings
from temporalio.client import Client, WorkflowExecutionStatus
from temporalio.worker import Worker

from apps.analysis.tasks import execute_module_step

logging.basicConfig(level=logging.INFO, format='%(asctime)s %(levelname)s %(name)s %(message)s')
logger = logging.getLogger(__name__)


async def main(analysis_id: str):
    temporal_host = os.environ.get('TEMPORAL_HOST', settings.TEMPORAL_HOST)
    task_queue = f'analysis-worker-{analysis_id}'

    client = await Client.connect(temporal_host, namespace=settings.TEMPORAL_NAMESPACE)
    logger.info(f'ANALYSIS-Worker connected. Queue: {task_queue}')

    worker = Worker(
        client,
        task_queue=task_queue,
        activities=[execute_module_step],
    )

    # Run worker until the parent workflow completes
    workflow_id = f'analysis-{analysis_id}'
    logger.info(f'ANALYSIS-Worker running. Watching workflow: {workflow_id}')

    worker_task = asyncio.create_task(worker.run())
    monitor_task = asyncio.create_task(_monitor_workflow(client, workflow_id, worker))

    done, pending = await asyncio.wait(
        [worker_task, monitor_task],
        return_when=asyncio.FIRST_COMPLETED,
    )

    for task in pending:
        task.cancel()
    logger.info(f'ANALYSIS-Worker shutting down for analysis {analysis_id}')


async def _monitor_workflow(client: Client, workflow_id: str, worker: Worker):
    """Poll until the analysis workflow is no longer running, then shutdown the worker."""
    import asyncio
    terminal_statuses = {
        WorkflowExecutionStatus.COMPLETED,
        WorkflowExecutionStatus.FAILED,
        WorkflowExecutionStatus.CANCELED,
        WorkflowExecutionStatus.TERMINATED,
        WorkflowExecutionStatus.TIMED_OUT,
    }
    while True:
        try:
            handle = client.get_workflow_handle(workflow_id)
            desc = await handle.describe()
            if desc.status in terminal_statuses:
                logger.info(f'Workflow {workflow_id} finished with status {desc.status}. Stopping worker.')
                await worker.shutdown()
                return
        except Exception as e:
            logger.warning(f'Error checking workflow status: {e}')
        await asyncio.sleep(10)


if __name__ == '__main__':
    if len(sys.argv) < 2:
        print('Usage: analysis_worker.py <analysis_id>')
        sys.exit(1)
    asyncio.run(main(sys.argv[1]))
