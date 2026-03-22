"""
Temporal workflow definition for analysis execution.
Runs on the META-Worker (task queue: meta-worker).
"""
from datetime import timedelta
from typing import Optional

from temporalio import workflow
from temporalio.common import RetryPolicy
from temporalio.exceptions import ActivityError

with workflow.unsafe.imports_passed_through():
    from apps.analysis.tasks import (
        provision_compute,
        wait_for_worker_ready,
        execute_module_step,
        finalize_analysis,
        fail_analysis,
        teardown_compute,
    )


@workflow.defn
class RunAnalysisWorkflow:
    @workflow.run
    async def run(self, analysis_id: str) -> str:
        instance_id: Optional[str] = None

        try:
            # Load pipeline steps from DB (via side effect to keep workflow deterministic)
            step_ids = await workflow.execute_activity(
                _load_step_ids,
                args=[analysis_id],
                start_to_close_timeout=timedelta(seconds=30),
                retry_policy=RetryPolicy(maximum_attempts=3),
            )

            # 1. Provision compute node
            instance_id = await workflow.execute_activity(
                provision_compute,
                args=[analysis_id],
                start_to_close_timeout=timedelta(minutes=10),
                retry_policy=RetryPolicy(maximum_attempts=2),
            )

            # 2. Wait for ANALYSIS-Worker to register on its task queue
            await workflow.execute_activity(
                wait_for_worker_ready,
                args=[analysis_id, instance_id],
                start_to_close_timeout=timedelta(minutes=6),
                retry_policy=RetryPolicy(maximum_attempts=1),
            )

            analysis_queue = f'analysis-worker-{analysis_id}'

            # 3. Execute each step sequentially on the ANALYSIS-Worker
            total_steps = len(step_ids)
            for i, step_id in enumerate(step_ids):
                await workflow.execute_activity(
                    execute_module_step,
                    args=[analysis_id, step_id],
                    task_queue=analysis_queue,
                    start_to_close_timeout=timedelta(hours=6),
                    retry_policy=RetryPolicy(maximum_attempts=1),
                )
                # Update progress after each step
                progress = int((i + 1) / total_steps * 100)
                await workflow.execute_activity(
                    _update_progress,
                    args=[analysis_id, progress],
                    start_to_close_timeout=timedelta(seconds=10),
                )

            # 4. Finalize
            await workflow.execute_activity(
                finalize_analysis,
                args=[analysis_id],
                start_to_close_timeout=timedelta(seconds=30),
            )

        except Exception as exc:
            error_msg = str(exc)
            if isinstance(exc, ActivityError) and exc.cause:
                error_msg = str(exc.cause)
            await workflow.execute_activity(
                fail_analysis,
                args=[analysis_id, error_msg],
                start_to_close_timeout=timedelta(seconds=30),
                retry_policy=RetryPolicy(maximum_attempts=3),
            )
        finally:
            if instance_id:
                await workflow.execute_activity(
                    teardown_compute,
                    args=[analysis_id, instance_id],
                    start_to_close_timeout=timedelta(minutes=5),
                    retry_policy=RetryPolicy(maximum_attempts=3),
                )

        return analysis_id


# ─── Helper activities (lightweight, run on META-Worker) ───────────────────

@workflow.defn
def _load_step_ids(analysis_id: str):
    pass  # defined below as activity


from temporalio import activity as _activity


@_activity.defn(name='_load_step_ids')
async def _load_step_ids(analysis_id: str) -> list:
    """Load AnalysisStep IDs in order. Returns list of step DB IDs."""
    from asgiref.sync import sync_to_async
    from apps.analysis.models import AnalysisStep

    def _load():
        return list(
            AnalysisStep.objects.filter(analysis_id=analysis_id)
            .order_by('order')
            .values_list('id', flat=True)
        )
    return await sync_to_async(_load)()


@_activity.defn(name='_update_progress')
async def _update_progress(analysis_id: str, progress: int) -> None:
    from asgiref.sync import sync_to_async
    from apps.analysis.models import Analysis

    def _update():
        Analysis.objects.filter(id=analysis_id).update(progress=progress, status='running')
    await sync_to_async(_update)()
