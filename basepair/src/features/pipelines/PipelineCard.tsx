import { useNavigate } from 'react-router-dom';
import type { Pipeline } from '../../types/pipeline';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';

export function PipelineCard({ pipeline }: { pipeline: Pipeline }) {
  const navigate = useNavigate();

  return (
    <Card
      className="hover:bg-[#252a2e] transition-colors border border-[#434653]/30 hover:border-[#b7c4ff]/20 cursor-pointer"
      onClick={() => navigate(`/pipelines/${pipeline.id}`)}
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="material-symbols-outlined text-[#b7c4ff] text-xl">account_tree</span>
          <div>
            <h3 className="text-sm font-semibold text-[#e2e2e9] font-[Space_Grotesk]">{pipeline.name}</h3>
            <Badge variant="default" className="mt-0.5">v{pipeline.version}</Badge>
          </div>
        </div>
        <span className="text-xs text-[#8d9199] font-[Inter] shrink-0">
          ~{pipeline.estimated_runtime_minutes}m
        </span>
      </div>

      <p className="text-xs text-[#8d9199] font-[Inter] line-clamp-2 mb-4">{pipeline.description}</p>

      {/* Step flow */}
      <div className="flex items-center gap-0.5 overflow-x-auto pb-1">
        {pipeline.steps.map((step, i) => (
          <div key={step.order} className="flex items-center gap-0.5 shrink-0">
            <span className="text-xs text-[#c4c6d0] bg-[#252a2e] rounded px-1.5 py-0.5 font-[Inter]">
              {step.module_name}
            </span>
            {i < pipeline.steps.length - 1 && (
              <span className="material-symbols-outlined text-[#434653]" style={{ fontSize: 14 }}>
                chevron_right
              </span>
            )}
          </div>
        ))}
      </div>

      <div className="flex items-center gap-2 mt-3">
        {pipeline.genome_references.map((ref) => (
          <Badge key={ref} variant="secondary">{ref}</Badge>
        ))}
      </div>
    </Card>
  );
}
