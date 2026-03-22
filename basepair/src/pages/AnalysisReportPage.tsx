import { useParams, useNavigate } from 'react-router-dom';
import { PageContainer } from '../components/layout/PageContainer';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Card } from '../components/ui/Card';
import { ProgressBar } from '../components/ui/ProgressBar';
import { StatusIcon } from '../components/ui/StatusIcon';
import { PageLoader } from '../components/ui/Spinner';
import { OutputFileList } from '../features/analysis/OutputFileList';
import { PipelineGraph } from '../features/pipelines/PipelineGraph';
import { useAnalysisJob } from '../hooks/useAnalysis';
import { usePipeline } from '../hooks/usePipelines';
import { formatDateTime } from '../utils/formatDate';

export function AnalysisReportPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { job, loading, error } = useAnalysisJob(id!);
  const { pipeline } = usePipeline(job?.pipeline_id ?? '');

  if (loading) return <PageLoader />;
  if (error || !job) return (
    <PageContainer>
      <div className="text-[#ffb4ab] text-sm font-[Inter]">{error || 'Job not found'}</div>
    </PageContainer>
  );

  const isTerminal = job.status === 'completed' || job.status === 'failed';

  return (
    <PageContainer
      title={job.name}
      subtitle={`Job ID: ${job.id} · ${job.pipeline_name}`}
      actions={
        <div className="flex gap-2">
          <Button variant="ghost" icon="arrow_back" onClick={() => navigate('/dashboard')}>Dashboard</Button>
          {job.status === 'completed' && (
            <Button icon="download">Export Report</Button>
          )}
        </div>
      }
    >
      <div className="grid grid-cols-3 gap-6">
        <div className="col-span-2 space-y-5">
          {/* Status overview */}
          <Card className="border border-[#434653]/30">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <StatusIcon status={job.status} size={24} />
                <div>
                  <p className="text-sm font-semibold text-[#e2e2e9] font-[Space_Grotesk]">
                    {job.status === 'running' ? 'Analysis in Progress' :
                     job.status === 'pending' ? 'Analysis Queued' :
                     job.status === 'completed' ? 'Analysis Complete' :
                     'Analysis Failed'}
                  </p>
                  <p className="text-xs text-[#8d9199] font-[Inter]">
                    {job.status === 'running' && 'Processing your samples…'}
                    {job.status === 'pending' && 'Waiting to be picked up by a worker…'}
                    {job.status === 'completed' && `Completed · ${formatDateTime(job.updated_at)}`}
                    {job.status === 'failed' && job.error_message}
                  </p>
                </div>
              </div>
              <Badge variant={job.status}>{job.status}</Badge>
            </div>

            <ProgressBar
              value={job.progress}
              showLabel
              color={job.status === 'completed' ? 'success' : job.status === 'failed' ? 'primary' : 'primary'}
            />

            {!isTerminal && (
              <p className="mt-2 text-xs text-[#8d9199] font-[Inter] flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-[#b7c4ff] animate-pulse inline-block" />
                Auto-refreshing every 3 seconds
              </p>
            )}
          </Card>

          {/* Pipeline progress */}
          {(job.step_progress.length > 0 || pipeline) && (
            <Card className="border border-[#434653]/30">
              <h3 className="text-xs uppercase tracking-wider text-[#8d9199] font-[Inter] mb-5">Pipeline Steps</h3>
              {pipeline && (
                <PipelineGraph steps={pipeline.steps} stepProgress={job.step_progress} />
              )}
              {!pipeline && job.step_progress.length > 0 && (
                <div className="space-y-2">
                  {job.step_progress.map((sp) => (
                    <div key={sp.step_order} className="flex items-center gap-3 text-sm font-[Inter]">
                      <StatusIcon status={sp.status} size={16} />
                      <span className="text-[#c4c6d0]">{sp.module_name}</span>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          )}

          {/* Output files */}
          {job.output_files && job.output_files.length > 0 && (
            <Card className="border border-[#434653]/30">
              <h3 className="text-xs uppercase tracking-wider text-[#8d9199] font-[Inter] mb-4">Output Files</h3>
              <OutputFileList files={job.output_files} />
            </Card>
          )}
        </div>

        {/* Metadata sidebar */}
        <div className="space-y-4">
          <Card className="border border-[#434653]/30">
            <h3 className="text-xs uppercase tracking-wider text-[#8d9199] font-[Inter] mb-3">Job Details</h3>
            <dl className="space-y-3 text-sm font-[Inter]">
              <div>
                <dt className="text-xs text-[#8d9199]">Pipeline</dt>
                <dd className="text-[#e2e2e9] mt-0.5">{job.pipeline_name}</dd>
              </div>
              <div>
                <dt className="text-xs text-[#8d9199]">Samples</dt>
                <dd className="mt-0.5 space-y-1">
                  {job.sample_names.map((name, i) => (
                    <p key={i} className="text-[#c4c6d0] text-xs">{name}</p>
                  ))}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#8d9199]">Created</dt>
                <dd className="text-[#e2e2e9] mt-0.5">{formatDateTime(job.created_at)}</dd>
              </div>
              <div>
                <dt className="text-xs text-[#8d9199]">Last Updated</dt>
                <dd className="text-[#e2e2e9] mt-0.5">{formatDateTime(job.updated_at)}</dd>
              </div>
            </dl>
          </Card>

          {job.status === 'failed' && (
            <Card className="border border-[#ffb4ab]/30 bg-[#4a1a1a]/20">
              <div className="flex items-center gap-2 mb-2">
                <span className="material-symbols-outlined text-[#ffb4ab] text-base">error</span>
                <h3 className="text-xs uppercase tracking-wider text-[#ffb4ab] font-[Inter]">Error</h3>
              </div>
              <p className="text-xs text-[#c4c6d0] font-[Inter]">
                {job.error_message || 'An unexpected error occurred. Please try again.'}
              </p>
              <Button variant="ghost" size="sm" className="mt-3 w-full" onClick={() => navigate('/analysis/new')}>
                Retry Analysis
              </Button>
            </Card>
          )}
        </div>
      </div>
    </PageContainer>
  );
}
