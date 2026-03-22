import { useState } from 'react';
import { PageContainer } from '../components/layout/PageContainer';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { PageLoader } from '../components/ui/Spinner';
import { SampleTable } from '../features/samples/SampleTable';
import { SampleUploadModal } from '../features/samples/SampleUploadModal';
import { useSamples } from '../hooks/useSamples';

export function SamplesPage() {
  const { samples, loading, error, refetch } = useSamples();
  const [search, setSearch] = useState('');
  const [uploadOpen, setUploadOpen] = useState(false);

  const filtered = samples.filter((s) =>
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.type.toLowerCase().includes(search.toLowerCase()) ||
    s.genome_reference.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <PageContainer
      title="Samples Library"
      subtitle={`${samples.length} genomic samples`}
      actions={
        <Button icon="upload" onClick={() => setUploadOpen(true)}>
          Upload Samples
        </Button>
      }
    >
      <div className="mb-5">
        <Input
          icon="search"
          placeholder="Search samples…"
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
        <div className="bg-[#1b2024] rounded-lg p-5 border border-[#434653]/30">
          <SampleTable samples={filtered} />
          {filtered.length === 0 && (
            <p className="text-center py-8 text-[#8d9199] text-sm font-[Inter]">No samples found.</p>
          )}
        </div>
      )}

      <SampleUploadModal
        open={uploadOpen}
        onClose={() => setUploadOpen(false)}
        onUploaded={refetch}
      />
    </PageContainer>
  );
}
