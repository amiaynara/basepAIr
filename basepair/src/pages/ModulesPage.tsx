import { useState } from 'react';
import { PageContainer } from '../components/layout/PageContainer';
import { Input } from '../components/ui/Input';
import { PageLoader } from '../components/ui/Spinner';
import { ModuleTable } from '../features/modules/ModuleTable';
import { useModules } from '../hooks/useModules';

export function ModulesPage() {
  const { modules, loading, error } = useModules();
  const [search, setSearch] = useState('');

  const filtered = modules.filter((m) =>
    m.name.toLowerCase().includes(search.toLowerCase()) ||
    m.category.toLowerCase().includes(search.toLowerCase()) ||
    m.description.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <PageContainer
      title="Module Catalog"
      subtitle={`${modules.length} computational biology modules`}
    >
      <div className="mb-5">
        <Input
          icon="search"
          placeholder="Search modules…"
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
          <ModuleTable modules={filtered} />
          {filtered.length === 0 && (
            <p className="text-center py-8 text-[#8d9199] text-sm font-[Inter]">No modules found.</p>
          )}
        </div>
      )}
    </PageContainer>
  );
}
