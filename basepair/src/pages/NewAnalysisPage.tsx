import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PageContainer } from '../components/layout/PageContainer';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { PageLoader } from '../components/ui/Spinner';
import { StepSelectPipeline } from '../features/analysis/StepSelectPipeline';
import { StepSelectSamples } from '../features/analysis/StepSelectSamples';
import { usePipelines } from '../hooks/usePipelines';
import { useSamples } from '../hooks/useSamples';
import { useCreateAnalysis } from '../hooks/useAnalysis';
import { cn } from '../utils/cn';

const STEPS = [
  { num: '01', label: 'Select Pipeline' },
  { num: '02', label: 'Select Samples' },
  { num: '03', label: 'Review & Launch' },
];

export function NewAnalysisPage() {
  const navigate = useNavigate();
  const { pipelines, loading: pipelinesLoading } = usePipelines();
  const { samples, loading: samplesLoading } = useSamples();
  const { createJob, loading: creating, error: createError } = useCreateAnalysis();

  const [step, setStep] = useState(0);
  const [selectedPipelineId, setSelectedPipelineId] = useState<string | null>(null);
  const [selectedSampleIds, setSelectedSampleIds] = useState<string[]>([]);
  const [jobName, setJobName] = useState('');

  const selectedPipeline = pipelines.find((p) => p.id === selectedPipelineId);

  const toggleSample = (id: string) => {
    setSelectedSampleIds((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
    );
  };

  const handleLaunch = async () => {
    if (!selectedPipelineId || selectedSampleIds.length === 0) return;
    const job = await createJob({
      name: jobName || `${selectedPipeline?.name} — ${new Date().toLocaleDateString()}`,
      pipeline_id: selectedPipelineId,
      sample_ids: selectedSampleIds,
    });
    if (job) navigate(`/analysis/${job.id}`);
  };

  if (pipelinesLoading || samplesLoading) return <PageLoader />;

  return (
    <PageContainer title="New Analysis" subtitle="Configure and launch an analysis job">
      {/* Step indicator */}
      <div className="flex items-center gap-0 mb-8">
        {STEPS.map((s, i) => (
          <div key={i} className="flex items-center gap-0">
            <button
              onClick={() => i < step && setStep(i)}
              className={cn(
                'flex items-center gap-2 px-4 py-2 rounded-full text-sm font-[Inter] transition-colors',
                i === step
                  ? 'bg-[#b7c4ff]/15 text-[#b7c4ff]'
                  : i < step
                  ? 'text-[#6dd58c] cursor-pointer'
                  : 'text-[#434653] cursor-default'
              )}
            >
              <span className={cn(
                'w-6 h-6 rounded-full text-xs font-semibold flex items-center justify-center',
                i === step ? 'bg-[#b7c4ff] text-[#001557]'
                  : i < step ? 'bg-[#6dd58c] text-[#001e28]'
                  : 'bg-[#252a2e] text-[#434653]'
              )}>
                {i < step ? '✓' : s.num}
              </span>
              {s.label}
            </button>
            {i < STEPS.length - 1 && (
              <span className="mx-1 text-[#434653] material-symbols-outlined text-base">chevron_right</span>
            )}
          </div>
        ))}
      </div>

      {/* Step 0: Select Pipeline */}
      {step === 0 && (
        <div>
          <StepSelectPipeline
            pipelines={pipelines}
            selectedId={selectedPipelineId}
            onSelect={setSelectedPipelineId}
          />
          <div className="flex justify-end mt-6">
            <Button
              onClick={() => setStep(1)}
              disabled={!selectedPipelineId}
              icon="arrow_forward"
            >
              Continue
            </Button>
          </div>
        </div>
      )}

      {/* Step 1: Select Samples */}
      {step === 1 && (
        <div>
          <StepSelectSamples
            samples={samples}
            selectedIds={selectedSampleIds}
            onToggle={toggleSample}
          />
          <div className="flex justify-between mt-6">
            <Button variant="ghost" icon="arrow_back" onClick={() => setStep(0)}>Back</Button>
            <Button
              onClick={() => setStep(2)}
              disabled={selectedSampleIds.length === 0}
              icon="arrow_forward"
            >
              Continue ({selectedSampleIds.length} selected)
            </Button>
          </div>
        </div>
      )}

      {/* Step 2: Review */}
      {step === 2 && (
        <div className="max-w-xl">
          <Card className="border border-[#434653]/30 space-y-5">
            <div>
              <h3 className="text-xs uppercase tracking-wider text-[#8d9199] font-[Inter] mb-3">Job Name</h3>
              <Input
                placeholder={`${selectedPipeline?.name} — ${new Date().toLocaleDateString()}`}
                value={jobName}
                onChange={(e) => setJobName(e.target.value)}
              />
            </div>

            <div>
              <h3 className="text-xs uppercase tracking-wider text-[#8d9199] font-[Inter] mb-2">Pipeline</h3>
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[#b7c4ff] text-base">account_tree</span>
                <p className="text-sm text-[#e2e2e9] font-[Inter]">{selectedPipeline?.name}</p>
                <span className="text-xs text-[#8d9199]">v{selectedPipeline?.version}</span>
              </div>
            </div>

            <div>
              <h3 className="text-xs uppercase tracking-wider text-[#8d9199] font-[Inter] mb-2">
                Samples ({selectedSampleIds.length})
              </h3>
              <div className="space-y-1">
                {selectedSampleIds.map((sid) => {
                  const s = samples.find((x) => x.id === sid);
                  return (
                    <div key={sid} className="flex items-center gap-2 text-sm text-[#c4c6d0] font-[Inter]">
                      <span className="material-symbols-outlined text-[#8d9199] text-sm">biotech</span>
                      {s?.name ?? sid}
                    </div>
                  );
                })}
              </div>
            </div>

            {createError && (
              <p className="text-xs text-[#ffb4ab] font-[Inter]">{createError}</p>
            )}

            <div className="flex items-center gap-2 bg-[#004e5f]/30 rounded-lg px-3 py-2">
              <span className="material-symbols-outlined text-[#3cd7ff] text-base">schedule</span>
              <p className="text-xs text-[#c4c6d0] font-[Inter]">
                Estimated runtime: ~{selectedPipeline?.estimated_runtime_minutes ?? 0} minutes
              </p>
            </div>
          </Card>

          <div className="flex justify-between mt-6">
            <Button variant="ghost" icon="arrow_back" onClick={() => setStep(1)}>Back</Button>
            <Button icon="rocket_launch" loading={creating} onClick={handleLaunch}>
              Launch Analysis
            </Button>
          </div>
        </div>
      )}
    </PageContainer>
  );
}
