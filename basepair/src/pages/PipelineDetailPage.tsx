import { useParams, useNavigate } from 'react-router-dom';
import { PageContainer } from '../components/layout/PageContainer';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Card } from '../components/ui/Card';
import { PageLoader } from '../components/ui/Spinner';
import { usePipeline } from '../hooks/usePipelines';
import { formatDate } from '../utils/formatDate';

const MODULE_ICONS: Record<string, string> = {
  'FastQC':               'fact_check',
  'BWA-MEM':              'align_horizontal_left',
  'Picard MarkDuplicates':'filter_alt',
  'GATK HaplotypeCaller': 'genetics',
  'SnpEff':               'label',
  'STAR Aligner':         'ssid_chart',
};

export function PipelineDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { pipeline, loading, error } = usePipeline(id!);

  if (loading) return <PageLoader />;
  if (error || !pipeline) return (
    <PageContainer>
      <p className="text-[#ffb4ab] text-sm font-[Inter]">{error || 'Pipeline not found'}</p>
    </PageContainer>
  );

  return (
    <PageContainer
      title={pipeline.name}
      subtitle={`v${pipeline.version} · ${pipeline.steps.length} modules · ${pipeline.maintainer}`}
      actions={
        <div className="flex gap-2">
          <Button variant="ghost" size="sm" icon="arrow_back" onClick={() => navigate('/pipelines')}>
            Pipelines
          </Button>
          <Button size="sm" icon="play_circle" onClick={() => navigate('/analysis/new')}>
            Run Pipeline
          </Button>
        </div>
      }
    >
      <div className="grid grid-cols-3 gap-5">

        {/* ── Left / main column ── */}
        <div className="col-span-2 space-y-4">

          {/* Description */}
          <Card className="border border-[#434653]/30">
            <p className="text-sm text-[#c4c6d0] font-[Inter] leading-relaxed">{pipeline.description}</p>
          </Card>

          {/* Architecture — horizontal step cards */}
          <Card className="border border-[#434653]/30">
            <h3 className="text-xs uppercase tracking-wider text-[#8d9199] font-[Inter] mb-5">Architecture</h3>
            <div className="flex items-start gap-0 overflow-x-auto pb-2">
              {pipeline.steps.map((step, i) => {
                const icon = MODULE_ICONS[step.module_name] ?? 'extension';
                return (
                  <div key={step.order} className="flex items-center gap-0 shrink-0">
                    {/* Step card */}
                    <button
                      onClick={() => navigate(`/modules/${step.module_id}`)}
                      className="flex flex-col items-center gap-2 px-3 py-3 rounded-lg bg-[#252a2e] hover:bg-[#353a3e] transition-colors text-center w-28 border border-[#434653]/30 hover:border-[#b7c4ff]/20"
                    >
                      <div className="w-8 h-8 rounded-lg bg-[#b7c4ff]/10 flex items-center justify-center">
                        <span className="material-symbols-outlined text-[#b7c4ff]" style={{ fontSize: 16 }}>
                          {icon}
                        </span>
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-[#e2e2e9] font-[Space_Grotesk] leading-tight">
                          {step.module_name}
                        </p>
                        <p className="text-[10px] text-[#434653] mt-0.5 font-[Inter]">Step {step.order}</p>
                      </div>
                    </button>
                    {/* Connector */}
                    {i < pipeline.steps.length - 1 && (
                      <div className="flex items-center w-6 shrink-0">
                        <div className="h-px w-full bg-gradient-to-r from-[#b7c4ff]/40 to-[#3cd7ff]/40" />
                        <span className="material-symbols-outlined text-[#3cd7ff]/60 -ml-1" style={{ fontSize: 12 }}>
                          chevron_right
                        </span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </Card>

          {/* Step details — concise table */}
          <Card className="border border-[#434653]/30">
            <h3 className="text-xs uppercase tracking-wider text-[#8d9199] font-[Inter] mb-4">Step Details</h3>
            <div className="divide-y divide-[#434653]/20">
              {pipeline.steps.map((step) => (
                <div key={step.order} className="py-3 flex items-start gap-4">
                  <span className="w-5 h-5 rounded-full bg-[#252a2e] flex items-center justify-center text-xs text-[#8d9199] font-[Inter] shrink-0 mt-0.5">
                    {step.order}
                  </span>
                  <div className="flex-1 min-w-0">
                    <button
                      onClick={() => navigate(`/modules/${step.module_id}`)}
                      className="text-sm font-medium text-[#e2e2e9] hover:text-[#b7c4ff] font-[Space_Grotesk] transition-colors"
                    >
                      {step.module_name}
                    </button>
                    <p className="text-xs text-[#8d9199] font-[Inter] mt-0.5">{step.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* ── Right sidebar ── */}
        <div className="space-y-4">

          {/* Input requirements */}
          <Card className="border border-[#434653]/30">
            <h3 className="text-xs uppercase tracking-wider text-[#8d9199] font-[Inter] mb-3">Input Requirements</h3>
            <div className="space-y-2.5">
              <div>
                <p className="text-xs text-[#8d9199] font-[Inter] mb-1">Sample Types</p>
                <div className="flex flex-wrap gap-1">
                  {pipeline.input_sample_types.map((t) => (
                    <Badge key={t} variant="default">{t}</Badge>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-xs text-[#8d9199] font-[Inter] mb-1">Genome References</p>
                <div className="flex flex-wrap gap-1">
                  {pipeline.genome_references.map((ref) => (
                    <Badge key={ref} variant="secondary">{ref}</Badge>
                  ))}
                </div>
              </div>
            </div>
          </Card>

          {/* Compute resources */}
          <Card className="border border-[#434653]/30">
            <h3 className="text-xs uppercase tracking-wider text-[#8d9199] font-[Inter] mb-3">Compute Resources</h3>
            <div className="space-y-2.5 text-sm font-[Inter]">
              {[
                { icon: 'memory',    label: 'vCPUs',    value: `${pipeline.resources.vcpus} cores` },
                { icon: 'storage',   label: 'Memory',   value: `${pipeline.resources.memory_gb} GB` },
                { icon: 'hard_drive',label: 'Storage',  value: `~${pipeline.resources.storage_gb} GB` },
                { icon: 'schedule',  label: 'Runtime',  value: `~${pipeline.estimated_runtime_minutes} min` },
              ].map(({ icon, label, value }) => (
                <div key={label} className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-[#8d9199]">
                    <span className="material-symbols-outlined" style={{ fontSize: 15 }}>{icon}</span>
                    {label}
                  </div>
                  <span className="text-[#e2e2e9]">{value}</span>
                </div>
              ))}
            </div>
          </Card>

          {/* Compliance */}
          <Card className="border border-[#434653]/30">
            <h3 className="text-xs uppercase tracking-wider text-[#8d9199] font-[Inter] mb-3">Compliance</h3>
            <div className="space-y-2">
              {['SOC2', 'GDPR', 'CLIA-READY'].map((badge) => (
                <div key={badge} className="flex items-center gap-2 text-xs text-[#6dd58c] font-[Inter]">
                  <span className="material-symbols-outlined" style={{ fontSize: 15 }}>verified</span>
                  {badge}
                </div>
              ))}
            </div>
          </Card>

          {/* Meta */}
          <Card className="border border-[#434653]/30">
            <dl className="space-y-2.5 text-sm font-[Inter]">
              <div className="flex justify-between gap-2">
                <dt className="text-[#8d9199]">Maintainer</dt>
                <dd className="text-[#e2e2e9] text-right">{pipeline.maintainer}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-[#8d9199]">Version</dt>
                <dd><Badge variant="default">v{pipeline.version}</Badge></dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-[#8d9199]">Last updated</dt>
                <dd className="text-[#e2e2e9]">{formatDate(pipeline.updated_at)}</dd>
              </div>
            </dl>
          </Card>
        </div>
      </div>
    </PageContainer>
  );
}
