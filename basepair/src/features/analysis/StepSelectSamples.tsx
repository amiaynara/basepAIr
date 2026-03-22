import type { Sample } from '../../types/sample';
import { Badge, StatusDot } from '../../components/ui/Badge';
import { formatFileSize } from '../../utils/formatFileSize';
import { cn } from '../../utils/cn';

interface StepSelectSamplesProps {
  samples: Sample[];
  selectedIds: string[];
  onToggle: (id: string) => void;
}

export function StepSelectSamples({ samples, selectedIds, onToggle }: StepSelectSamplesProps) {
  return (
    <div className="space-y-2">
      {samples.map((sample) => {
        const selected = selectedIds.includes(sample.id);
        return (
          <button
            key={sample.id}
            onClick={() => onToggle(sample.id)}
            className={cn(
              'w-full flex items-center gap-4 rounded-lg px-4 py-3 text-left border transition-all duration-150 focus:outline-none',
              selected
                ? 'border-[#b7c4ff]/50 bg-[#b7c4ff]/10'
                : 'border-[#434653]/40 bg-[#252a2e] hover:border-[#b7c4ff]/30'
            )}
          >
            <div className={cn(
              'w-4 h-4 rounded border-2 flex items-center justify-center shrink-0 transition-colors',
              selected ? 'border-[#b7c4ff] bg-[#b7c4ff]' : 'border-[#434653]'
            )}>
              {selected && <span className="material-symbols-outlined text-[#001557]" style={{ fontSize: 12 }}>check</span>}
            </div>

            <span className="material-symbols-outlined text-[#8d9199] text-base shrink-0">biotech</span>

            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-[#e2e2e9] font-[Inter] truncate">{sample.name}</p>
              <p className="text-xs text-[#8d9199] font-[Inter]">{sample.genome_reference} · {formatFileSize(sample.size_bytes)}</p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <Badge variant={sample.status}>
                <StatusDot status={sample.status} />
                {sample.status}
              </Badge>
              <Badge variant="default">{sample.type}</Badge>
            </div>
          </button>
        );
      })}
    </div>
  );
}
