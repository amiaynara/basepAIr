import { useNavigate } from 'react-router-dom';
import { PageContainer } from '../components/layout/PageContainer';
import { Card } from '../components/ui/Card';
import { Badge, StatusDot } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { ProgressBar } from '../components/ui/ProgressBar';
import { PageLoader } from '../components/ui/Spinner';
import { useSamples } from '../hooks/useSamples';
import { useAnalysisList } from '../hooks/useAnalysis';
import { usePipelines } from '../hooks/usePipelines';
import { formatFileSize } from '../utils/formatFileSize';
import { timeAgo } from '../utils/formatDate';

function StatCard({ label, value, delta, icon }: { label: string; value: string; delta?: string; icon: string }) {
  return (
    <Card className="border border-[#434653]/30">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs text-[#8d9199] font-[Inter] uppercase tracking-wider">{label}</p>
          <p className="mt-2 text-3xl font-bold text-[#e2e2e9] font-[Space_Grotesk] tracking-tight">{value}</p>
          {delta && (
            <p className="mt-1 text-xs text-[#6dd58c] font-[Inter]">{delta}</p>
          )}
        </div>
        <div className="w-10 h-10 rounded-lg bg-[#b7c4ff]/10 flex items-center justify-center">
          <span className="material-symbols-outlined text-[#b7c4ff] text-xl">{icon}</span>
        </div>
      </div>
    </Card>
  );
}

export function DashboardPage() {
  const navigate = useNavigate();
  const { samples, loading: samplesLoading } = useSamples();
  const { jobs, loading: jobsLoading } = useAnalysisList();
  const { pipelines } = usePipelines();

  if (samplesLoading || jobsLoading) return <PageLoader />;

  const recentSamples = samples.slice(0, 4);
  const recentJobs = jobs.slice(0, 3);

  return (
    <PageContainer
      title="Dashboard"
      subtitle="Molecular Pulse — Unified analysis orchestration for precision medicine"
      actions={
        <Button icon="play_circle" onClick={() => navigate('/analysis/new')}>
          New Analysis
        </Button>
      }
    >
      {/* KPI Stats */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        <StatCard label="Total Samples" value={samples.length.toLocaleString()} delta="+12% this month" icon="biotech" />
        <StatCard label="Analysis Jobs" value={jobs.length.toLocaleString()} delta="+5.4% this month" icon="analytics" />
        <StatCard label="Pipelines" value={pipelines.length.toLocaleString()} icon="account_tree" />
      </div>

      <div className="grid grid-cols-5 gap-6">
        {/* Recent Samples */}
        <div className="col-span-3">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-[#c4c6d0] font-[Space_Grotesk] uppercase tracking-wider">
              Recent Samples
            </h2>
            <Button variant="ghost" size="sm" onClick={() => navigate('/samples')}>View all</Button>
          </div>
          <div className="space-y-2">
            {recentSamples.map((sample) => (
              <div
                key={sample.id}
                onClick={() => navigate(`/samples/${sample.id}`)}
                className="flex items-center gap-4 bg-[#1b2024] hover:bg-[#252a2e] rounded-lg px-4 py-3 cursor-pointer transition-colors"
              >
                <span className="material-symbols-outlined text-[#8d9199] text-base">biotech</span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-[#e2e2e9] font-[Inter] truncate">{sample.name}</p>
                  <p className="text-xs text-[#8d9199]">{sample.genome_reference} · {formatFileSize(sample.size_bytes)}</p>
                </div>
                <Badge variant={sample.status}>
                  <StatusDot status={sample.status} />
                  {sample.status}
                </Badge>
              </div>
            ))}
          </div>
        </div>

        {/* Analyses Stream */}
        <div className="col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-[#c4c6d0] font-[Space_Grotesk] uppercase tracking-wider">
              Analyses Stream
            </h2>
            <div className="flex items-center gap-1 text-xs text-[#b7c4ff] font-[Inter]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#b7c4ff] animate-pulse" />
              Live
            </div>
          </div>
          <div className="space-y-3">
            {recentJobs.map((job) => (
              <Card
                key={job.id}
                className="border border-[#434653]/30 cursor-pointer hover:border-[#b7c4ff]/20"
                onClick={() => navigate(`/analysis/${job.id}`)}
              >
                <div className="flex items-start justify-between mb-2">
                  <p className="text-sm font-medium text-[#e2e2e9] font-[Inter] truncate pr-2">{job.name}</p>
                  <Badge variant={job.status}>{job.status}</Badge>
                </div>
                <p className="text-xs text-[#8d9199] font-[Inter] mb-2">{job.pipeline_name}</p>
                <ProgressBar value={job.progress} showLabel color={job.status === 'completed' ? 'success' : 'primary'} />
                <p className="mt-1.5 text-xs text-[#8d9199] font-[Inter]">{timeAgo(job.updated_at)}</p>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </PageContainer>
  );
}
