import { useState } from 'react';
import { PageContainer } from '../components/layout/PageContainer';
import { Input } from '../components/ui/Input';
import { PageLoader } from '../components/ui/Spinner';
import { PipelineCard } from '../features/pipelines/PipelineCard';
import { usePipelines } from '../hooks/usePipelines';

export function PipelinesPage() {
  const { pipelines, loading, error } = usePipelines();
  const [search, setSearch] = useState('');

  const filtered = pipelines.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.description.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <PageContainer
      title="Pipelines"
      subtitle={`${pipelines.length} validated analysis pipelines`}
    >
      <div className="mb-5">
        <Input
          icon="search"
          placeholder="Search pipelines…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="max-w-xs"
        />
      </div>

      {loading ? (
        <PageLoader />
      ) : error ? (
        <div className="flex items-center gap-2 text-[#ffb4ab] text-sm font-[Inter]">
          <span className="material-symbols-outlined text-base">error</span>
          {error}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4">
          {filtered.map((pipeline) => (
            <PipelineCard key={pipeline.id} pipeline={pipeline} />
          ))}
          {filtered.length === 0 && (
            <p className="col-span-2 text-center py-8 text-[#8d9199] text-sm font-[Inter]">No pipelines found.</p>
          )}
        </div>
      )}
    </PageContainer>
  );
}
