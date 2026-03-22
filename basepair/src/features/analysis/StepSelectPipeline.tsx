import { useState } from 'react';
import type { Pipeline } from '../../types/pipeline';
import { Badge } from '../../components/ui/Badge';
import { cn } from '../../utils/cn';

interface StepSelectPipelineProps {
  pipelines: Pipeline[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}

export function StepSelectPipeline({ pipelines, selectedId, onSelect }: StepSelectPipelineProps) {
  const [search, setSearch] = useState('');

  const filtered = search.trim()
    ? pipelines.filter((p) =>
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        p.description.toLowerCase().includes(search.toLowerCase()) ||
        p.genome_references.some((r) => r.toLowerCase().includes(search.toLowerCase()))
      )
    : pipelines;

  return (
    <div>
      {/* Search */}
      <div className="relative mb-4 max-w-sm">
        <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-[#8d9199] pointer-events-none" style={{ fontSize: 17 }}>
          search
        </span>
        <input
          type="text"
          placeholder="Search pipelines…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full bg-[#252a2e] text-[#e2e2e9] font-[Inter] text-sm rounded border-0 border-b-2 border-[#434653] pl-9 pr-3 py-2.5 outline-none transition-colors placeholder:text-[#8d9199] focus:border-[#3cd7ff] focus:bg-[#1b2024]"
        />
        {search && (
          <button
            onClick={() => setSearch('')}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8d9199] hover:text-[#e2e2e9] transition-colors"
          >
            <span className="material-symbols-outlined" style={{ fontSize: 16 }}>close</span>
          </button>
        )}
      </div>

      {filtered.length === 0 && (
        <p className="text-sm text-[#8d9199] font-[Inter] py-4">No pipelines match "{search}".</p>
      )}

      <div className="grid grid-cols-2 gap-3">
        {filtered.map((pipeline) => {
          const selected = pipeline.id === selectedId;
          return (
            <button
              key={pipeline.id}
              onClick={() => onSelect(pipeline.id)}
              className={cn(
                'text-left rounded-lg p-4 border transition-all duration-150 focus:outline-none',
                selected
                  ? 'border-[#b7c4ff]/50 bg-[#b7c4ff]/10 ring-1 ring-[#b7c4ff]/30'
                  : 'border-[#434653]/40 bg-[#252a2e] hover:border-[#b7c4ff]/30 hover:bg-[#252a2e]/80'
              )}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className={cn(
                    'material-symbols-outlined text-base',
                    selected ? 'text-[#b7c4ff]' : 'text-[#8d9199]'
                  )}>account_tree</span>
                  <p className="text-sm font-semibold text-[#e2e2e9] font-[Space_Grotesk]">{pipeline.name}</p>
                </div>
                {selected && <span className="material-symbols-outlined text-[#b7c4ff] text-base">check_circle</span>}
              </div>
              <div className="mt-1 flex items-center gap-2">
                <Badge variant="default">v{pipeline.version}</Badge>
                <span className="text-xs text-[#8d9199] font-[Inter]">~{pipeline.estimated_runtime_minutes}m</span>
              </div>
              <p className="mt-2 text-xs text-[#8d9199] font-[Inter] line-clamp-2">{pipeline.description}</p>
            </button>
          );
        })}
      </div>
    </div>
  );
}
