import type { PipelineStep } from '../../types/pipeline';
import type { StepProgress } from '../../types/analysis';
import { StatusIcon } from '../../components/ui/StatusIcon';
import type { Status } from '../../types/common';

interface PipelineGraphProps {
  steps: PipelineStep[];
  stepProgress?: StepProgress[];
}

export function PipelineGraph({ steps, stepProgress }: PipelineGraphProps) {
  const getStatus = (order: number): Status => {
    const sp = stepProgress?.find((s) => s.step_order === order);
    return sp?.status ?? 'pending';
  };

  return (
    <div className="flex flex-col gap-0">
      {steps.map((step, i) => {
        const status = getStatus(step.order);
        const isActive = status === 'running';
        const isDone = status === 'completed';

        return (
          <div key={step.order} className="flex gap-4">
            {/* Connector line */}
            <div className="flex flex-col items-center w-8 shrink-0">
              <div className={`
                w-8 h-8 rounded-full flex items-center justify-center shrink-0 mt-0.5
                ${isDone ? 'bg-[#1a4a2e]' : isActive ? 'bg-[#003ec5]/40' : 'bg-[#252a2e]'}
                ${isActive ? 'ring-2 ring-[#b7c4ff]/40' : ''}
              `}>
                {stepProgress ? (
                  <StatusIcon status={status} size={16} />
                ) : (
                  <span className="text-xs font-semibold text-[#8d9199] font-[Inter]">{step.order}</span>
                )}
              </div>
              {i < steps.length - 1 && (
                <div className={`w-0.5 flex-1 mt-1 ${isDone ? 'bg-[#6dd58c]/40' : 'bg-[#434653]/60'}`} style={{ minHeight: 24 }} />
              )}
            </div>

            {/* Step content */}
            <div className={`pb-6 flex-1 ${i === steps.length - 1 ? 'pb-0' : ''}`}>
              <div className={`
                rounded-lg px-4 py-3
                ${isActive ? 'bg-[#003ec5]/20 border border-[#b7c4ff]/20' : 'bg-[#252a2e]'}
              `}>
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold text-[#e2e2e9] font-[Space_Grotesk]">
                    {step.module_name}
                  </p>
                  {isActive && (
                    <span className="text-xs text-[#b7c4ff] font-[Inter] animate-pulse">Running…</span>
                  )}
                </div>
                <p className="mt-0.5 text-xs text-[#8d9199] font-[Inter]">{step.description}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
