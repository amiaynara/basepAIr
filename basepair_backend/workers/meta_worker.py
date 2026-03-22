"""
META-Worker — persistent Temporal worker.
Handles workflow orchestration: provisioning compute, routing module steps,
and tearing down compute after each analysis.

Run with:
    DJANGO_SETTINGS_MODULE=basepair_backend.settings.local python workers/meta_worker.py
"""
import asyncio
import logging
import os
import sys

# Ensure project root is on PYTHONPATH
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'basepair_backend.settings.local')

import django
django.setup()

from django.conf import settings
from temporalio.client import Client
from temporalio.worker import Worker

from apps.analysis.workflows import RunAnalysisWorkflow, _load_step_ids, _update_progress
from apps.analysis.tasks import (
    provision_compute,
    wait_for_worker_ready,
    finalize_analysis,
    fail_analysis,
    teardown_compute,
)

logging.basicConfig(level=logging.INFO, format='%(asctime)s %(levelname)s %(name)s %(message)s')
logger = logging.getLogger(__name__)


async def main():
    client = await Client.connect(
        settings.TEMPORAL_HOST,
        namespace=settings.TEMPORAL_NAMESPACE,
    )
    logger.info(f'META-Worker connected to Temporal at {settings.TEMPORAL_HOST}')

    worker = Worker(
        client,
        task_queue='meta-worker',
        workflows=[RunAnalysisWorkflow],
        activities=[
            provision_compute,
            wait_for_worker_ready,
            finalize_analysis,
            fail_analysis,
            teardown_compute,
            _load_step_ids,
            _update_progress,
        ],
    )
    logger.info('META-Worker starting on task queue: meta-worker')
    await worker.run()


if __name__ == '__main__':
    asyncio.run(main())
