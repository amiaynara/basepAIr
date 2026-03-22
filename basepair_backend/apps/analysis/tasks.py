"""
Temporal activities for analysis workflow.
These are registered on both the META-Worker and ANALYSIS-Worker as appropriate.
"""
import os
import subprocess
import tempfile
from datetime import datetime, timezone

from temporalio import activity

import django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'basepair_backend.settings.local')
django.setup()


@activity.defn
async def provision_compute(analysis_id: str) -> str:
    """
    Provision a compute node (Docker or EC2) for the analysis.
    Returns the instance_id.
    Registered on: META-Worker
    """
    from django.conf import settings
    from apps.analysis.models import Analysis
    from apps.core.factory import get_compute_driver

    analysis = await _get_analysis(analysis_id)
    driver = get_compute_driver()
    compute_config = {
        'temporal_host': settings.TEMPORAL_HOST,
        'django_api_url': os.environ.get('DJANGO_API_URL', 'http://localhost:8000'),
        'storage_endpoint': settings.STORAGE_CONFIG.get('endpoint_url', ''),
        'storage_bucket': settings.STORAGE_CONFIG.get('bucket', 'basepair'),
        'storage_access_key': settings.STORAGE_CONFIG.get('access_key', ''),
        'storage_secret_key': settings.STORAGE_CONFIG.get('secret_key', ''),
    }
    instance_id = driver.provision(analysis_id, compute_config)

    await _update_analysis(analysis_id, compute_instance_id=instance_id)
    activity.logger.info(f'Provisioned compute {instance_id} for analysis {analysis_id}')
    return instance_id


@activity.defn
async def wait_for_worker_ready(analysis_id: str, instance_id: str) -> bool:
    """
    Poll until the ANALYSIS-Worker on the compute node has registered with Temporal.
    Registered on: META-Worker
    """
    import asyncio
    from temporalio.client import Client
    from django.conf import settings

    client = await Client.connect(settings.TEMPORAL_HOST, namespace=settings.TEMPORAL_NAMESPACE)
    queue_name = f'analysis-worker-{analysis_id}'

    for _ in range(60):  # max 5 minutes
        try:
            # A task queue is "ready" if there's a poller on it
            resp = await client.workflow_service.describe_task_queue(
                namespace=settings.TEMPORAL_NAMESPACE,
                task_queue=queue_name,
            )
            if resp.pollers:
                return True
        except Exception:
            pass
        await asyncio.sleep(5)

    raise RuntimeError(f'ANALYSIS-Worker for {analysis_id} did not register within timeout')


@activity.defn
async def execute_module_step(analysis_id: str, step_id: int) -> dict:
    """
    Execute a single pipeline module step on the compute node.
    Registered on: ANALYSIS-Worker (runs locally on the compute node).
    """
    import asyncio
    from apps.analysis.models import AnalysisStep

    step = await _get_analysis_step(step_id)

    # Mark step as running
    await _update_step(step_id, status='running', started_at=datetime.now(timezone.utc))

    try:
        command = _build_command(step)
        activity.logger.info(f'Executing step {step_id}: {command[:100]}...')

        proc = await asyncio.create_subprocess_shell(
            command,
            stdout=asyncio.subprocess.PIPE,
            stderr=asyncio.subprocess.STDOUT,
        )
        stdout, _ = await proc.communicate()
        log_output = stdout.decode('utf-8', errors='replace')

        if proc.returncode != 0:
            raise RuntimeError(f'Command exited with code {proc.returncode}\n{log_output[-2000:]}')

        await _update_step(
            step_id,
            status='completed',
            completed_at=datetime.now(timezone.utc),
            log_output=log_output[-10000:],  # keep last 10k chars
        )
        return {'status': 'completed', 'step_id': step_id}

    except Exception as exc:
        await _update_step(
            step_id,
            status='failed',
            completed_at=datetime.now(timezone.utc),
            error_message=str(exc),
        )
        raise


@activity.defn
async def finalize_analysis(analysis_id: str) -> None:
    """
    Mark analysis as completed after all steps succeed.
    Registered on: META-Worker
    """
    await _update_analysis(analysis_id, status='completed', progress=100)
    activity.logger.info(f'Analysis {analysis_id} completed')


@activity.defn
async def fail_analysis(analysis_id: str, error_message: str) -> None:
    """Mark analysis as failed."""
    await _update_analysis(analysis_id, status='failed', error_message=error_message)


@activity.defn
async def teardown_compute(analysis_id: str, instance_id: str) -> None:
    """
    Terminate/remove the compute node.
    Registered on: META-Worker
    """
    if not instance_id:
        return
    from apps.core.factory import get_compute_driver
    driver = get_compute_driver()
    driver.terminate(instance_id)
    activity.logger.info(f'Terminated compute {instance_id} for analysis {analysis_id}')


# ──────────────────────────────────────────────
# Helpers (sync-to-async Django ORM wrappers)
# ──────────────────────────────────────────────

async def _get_analysis(analysis_id: str):
    from asgiref.sync import sync_to_async
    from apps.analysis.models import Analysis
    return await sync_to_async(
        Analysis.objects.select_related('pipeline').get
    )(id=analysis_id)


async def _get_analysis_step(step_id: int):
    from asgiref.sync import sync_to_async
    from apps.analysis.models import AnalysisStep
    return await sync_to_async(
        AnalysisStep.objects.select_related('pipeline_step__module', 'analysis').get
    )(id=step_id)


async def _update_analysis(analysis_id: str, **fields):
    from asgiref.sync import sync_to_async
    from apps.analysis.models import Analysis

    def _update():
        Analysis.objects.filter(id=analysis_id).update(**fields)
    await sync_to_async(_update)()


async def _update_step(step_id: int, **fields):
    from asgiref.sync import sync_to_async
    from apps.analysis.models import AnalysisStep

    def _update():
        AnalysisStep.objects.filter(id=step_id).update(**fields)
    await sync_to_async(_update)()


def _build_command(step) -> str:
    """
    Resolve a module's command_template with step parameters.
    Parameter overrides from the PipelineStep are merged over module defaults.
    """
    module = step.pipeline_step.module
    defaults = {p.name: p.default for p in module.parameters.all()}
    overrides = step.pipeline_step.parameter_overrides or {}
    params = {**defaults, **overrides}

    # Placeholder values for file paths (the ANALYSIS-Worker knows its working dir)
    analysis_id = str(step.analysis_id)
    step_order = step.order
    workdir = f'/tmp/basepair/{analysis_id}/step_{step_order}'
    params.setdefault('input_fastq_r1', f'{workdir}/input_r1.fastq.gz')
    params.setdefault('input_fastq_r2', f'{workdir}/input_r2.fastq.gz')
    params.setdefault('input_bam', f'{workdir}/input.bam')
    params.setdefault('input_vcf', f'{workdir}/input.vcf')
    params.setdefault('output_bam', f'{workdir}/output.bam')
    params.setdefault('output_vcf', f'{workdir}/output.vcf')
    params.setdefault('output_dir', workdir)
    params.setdefault('output_prefix', f'{workdir}/')
    params.setdefault('output_metrics', f'{workdir}/metrics.txt')
    params.setdefault('reference_fasta', '/references/genome.fa')
    params.setdefault('reference_dir', '/references')
    params.setdefault('genome_dir', '/references/star_genome')
    params.setdefault('memory_gb', module.resources_memory_gb)

    # Boolean flags
    for key, val in list(params.items()):
        if isinstance(val, bool):
            params[key] = str(val).upper()

    template = module.command_template
    try:
        return template.format(**params)
    except KeyError as e:
        raise ValueError(f"Missing template variable {e} in module '{module.name}'")
