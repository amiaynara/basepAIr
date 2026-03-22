import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { PageLoader } from '../components/ui/Spinner';
import { Badge } from '../components/ui/Badge';
import { useModule } from '../hooks/useModules';
import { usePipelines } from '../hooks/usePipelines';
import type { Module, ModuleParameter } from '../types/module';

// Derive a CLI command snippet from module data
function buildCliSnippet(module: Module): string {
  const slug = module.name.toLowerCase().replace(/\s+/g, '-');
  const lines: string[] = [
    `# Run ${module.name} via basepAIr`,
    `basepair module run ${slug} \\`,
  ];
  module.parameters.slice(0, 4).forEach((p, i) => {
    const val = p.type === 'string' ? `"${p.default}"` : String(p.default);
    const isLast = i === Math.min(module.parameters.length - 1, 3);
    lines.push(`  --${p.name} ${val}${isLast ? '' : ' \\'}`);
  });
  return lines.join('\n');
}

const OUTPUT_ICONS: Record<string, string> = {
  VCF:   'draft',
  GVCF:  'draft',
  BAM:   'database',
  HTML:  'bar_chart_4_bars',
  ZIP:   'folder_zip',
  SAM:   'description',
};

const OUTPUT_DESCRIPTIONS: Record<string, string> = {
  VCF:   'Variant Call Format — SNPs, indels, and structural variants',
  GVCF:  'Genomic VCF with reference confidence blocks for joint genotyping',
  BAM:   'Binary Alignment Map — coordinate-sorted aligned reads',
  HTML:  'Quality control report with per-base and sequence-level metrics',
  ZIP:   'Compressed QC data archive for downstream processing',
  SAM:   'Sequence Alignment Map — human-readable aligned reads',
};

function ParamField({ param }: { param: ModuleParameter }) {
  const icon: Record<string, string> = {
    string: 'attachment', number: 'tag', boolean: 'toggle_on', select: 'expand_more',
  };
  return (
    <div className="space-y-1">
      <label className="text-[10px] text-[#8d9199] uppercase tracking-[0.15em] font-[Inter]">
        {param.name.toUpperCase()}
      </label>
      <div className="bg-[#30353a]/40 px-3 py-2.5 flex items-center justify-between border-b-2 border-[#434653]/50 focus-within:border-[#3cd7ff] transition-colors">
        <span className="text-sm font-[Inter] text-[#b7c4ff] italic">{String(param.default)}</span>
        <span className="material-symbols-outlined text-[#8d9199]" style={{ fontSize: 16 }}>
          {icon[param.type] ?? 'edit'}
        </span>
      </div>
      <p className="text-[10px] text-[#434653] font-[Inter] italic">{param.description}</p>
    </div>
  );
}

export function ModuleDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { module, loading, error } = useModule(id!);
  const { pipelines } = usePipelines();
  const [copied, setCopied] = useState(false);

  if (loading) return <PageLoader />;
  if (error || !module) return (
    <div className="p-8 text-[#ffb4ab] text-sm font-[Inter]">{error || 'Module not found'}</div>
  );

  const usedInPipelines = pipelines.filter((p) => module.used_in_pipeline_ids.includes(p.id));
  const cliSnippet = buildCliSnippet(module);

  const copySnippet = () => {
    navigator.clipboard.writeText(cliSnippet);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="ml-0 min-h-screen bg-[#0f1418]">
      <div className="max-w-6xl mx-auto px-8 py-10">

        {/* ── Header ── */}
        <div className="mb-10">
          <button
            onClick={() => navigate('/modules')}
            className="flex items-center gap-1.5 text-[#3cd7ff] text-xs font-[Inter] uppercase tracking-[0.15em] mb-3 hover:opacity-80 transition-opacity"
          >
            <span className="material-symbols-outlined" style={{ fontSize: 14 }}>arrow_back</span>
            Modules
          </button>
          <div className="flex items-center gap-2 text-[#3cd7ff] mb-2">
            <span className="material-symbols-outlined" style={{ fontSize: 14 }}>terminal</span>
            <span className="font-[Inter] text-xs uppercase tracking-[0.2em]">
              Module ID: {module.id} · {module.tool_name}
            </span>
          </div>
          <h1 className="font-[Space_Grotesk] text-4xl font-medium tracking-tight text-[#e2e2e9] mb-3">
            {module.name}
          </h1>
          <p className="text-[#8d9199] text-base max-w-2xl leading-relaxed font-[Inter]">
            {module.description}
          </p>
          <div className="flex items-center gap-2 mt-4">
            <Badge variant="primary">{module.category}</Badge>
            <Badge variant="default">v{module.version}</Badge>
            {usedInPipelines.length > 0 && (
              <span className="text-xs text-[#8d9199] font-[Inter]">
                Used in {usedInPipelines.length} pipeline{usedInPipelines.length !== 1 ? 's' : ''}
              </span>
            )}
          </div>
        </div>

        {/* ── Bento grid 8 + 4 ── */}
        <div className="grid grid-cols-12 gap-5">

          {/* Left 8 cols */}
          <div className="col-span-12 lg:col-span-8 space-y-5">

            {/* Input Parameters */}
            <section className="bg-[#171c20] p-7 rounded-xl">
              <div className="flex items-center justify-between mb-7">
                <h2 className="text-lg font-[Space_Grotesk] font-bold text-[#e2e2e9]">
                  Input Parameters
                </h2>
                <span className="text-xs text-[#8d9199] font-[Inter] uppercase tracking-wide">
                  {module.parameters.length} fields
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-7">
                {module.parameters.map((p) => (
                  <ParamField key={p.name} param={p} />
                ))}
              </div>
            </section>

            {/* Deployment script */}
            <section className="bg-[#171c20] rounded-xl overflow-hidden border border-[#434653]/15">
              <div className="bg-[#252a2e] px-5 py-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#ffb4ab]/50" />
                  <span className="w-2.5 h-2.5 rounded-full bg-[#cdbdff]/50" />
                  <span className="w-2.5 h-2.5 rounded-full bg-[#3cd7ff]/50" />
                  <span className="ml-3 text-xs font-[Inter] text-[#8d9199]">deploy_module.sh</span>
                </div>
                <button
                  onClick={copySnippet}
                  className="flex items-center gap-1.5 text-xs text-[#b7c4ff] hover:text-[#e2e2e9] transition-colors font-[Inter]"
                >
                  <span className="material-symbols-outlined" style={{ fontSize: 14 }}>
                    {copied ? 'check' : 'content_copy'}
                  </span>
                  {copied ? 'Copied' : 'Copy'}
                </button>
              </div>
              <div className="p-6 font-mono text-sm leading-relaxed overflow-x-auto bg-[#0a0f13]">
                {cliSnippet.split('\n').map((line, i) => {
                  if (line.startsWith('#')) {
                    return <p key={i} className="text-[#3cd7ff]/70">{line}</p>;
                  }
                  if (line.startsWith('basepair')) {
                    return (
                      <p key={i}>
                        <span className="text-[#cdbdff]">basepair</span>
                        <span className="text-[#e2e2e9]">{line.slice('basepair'.length)}</span>
                      </p>
                    );
                  }
                  // --flag value
                  const match = line.match(/^(\s*)(--\S+)\s(.+)$/);
                  if (match) {
                    return (
                      <p key={i}>
                        <span>{match[1]}</span>
                        <span className="text-[#8d9199]">{match[2]} </span>
                        <span className="text-[#b7c4ff]">{match[3]}</span>
                      </p>
                    );
                  }
                  return <p key={i} className="text-[#e2e2e9]">{line}</p>;
                })}
              </div>
            </section>

            {/* Used in pipelines (if any) */}
            {usedInPipelines.length > 0 && (
              <section className="bg-[#171c20] p-6 rounded-xl">
                <h2 className="text-sm font-[Space_Grotesk] font-bold text-[#e2e2e9] mb-4 uppercase tracking-wide">
                  Used in Pipelines
                </h2>
                <div className="space-y-2">
                  {usedInPipelines.map((p) => (
                    <button
                      key={p.id}
                      onClick={() => navigate(`/pipelines/${p.id}`)}
                      className="w-full flex items-center gap-3 px-4 py-2.5 rounded-lg bg-[#252a2e] hover:bg-[#353a3e] transition-colors text-left"
                    >
                      <span className="material-symbols-outlined text-[#8d9199]" style={{ fontSize: 16 }}>account_tree</span>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-[#e2e2e9] font-[Inter] truncate">{p.name}</p>
                        <p className="text-xs text-[#8d9199]">v{p.version} · {p.steps.length} steps · ~{p.estimated_runtime_minutes}min</p>
                      </div>
                      <span className="material-symbols-outlined text-[#434653]" style={{ fontSize: 16 }}>chevron_right</span>
                    </button>
                  ))}
                </div>
              </section>
            )}
          </div>

          {/* Right 4 cols */}
          <div className="col-span-12 lg:col-span-4 space-y-5">

            {/* Resource Specs — cyan left border */}
            <section className="bg-[#252a2e] p-6 rounded-xl border-l-4 border-[#3cd7ff]">
              <h3 className="font-[Space_Grotesk] font-bold text-base mb-5 flex items-center gap-2 text-[#e2e2e9]">
                <span className="material-symbols-outlined text-[#3cd7ff]" style={{ fontSize: 18 }}>memory</span>
                Resource Specs
              </h3>
              <div className="space-y-4">
                {[
                  { label: 'Compute Engine',    value: `${module.resources.vcpus}-Core CPU` },
                  { label: 'Memory Allocation', value: `${module.resources.memory_gb} GB RAM` },
                  { label: 'Est. Runtime',      value: `~${module.resources.typical_runtime_minutes} min` },
                ].map(({ label, value }) => (
                  <div key={label} className="flex justify-between items-end border-b border-[#434653]/25 pb-3">
                    <span className="text-xs text-[#8d9199] uppercase tracking-wide font-[Inter]">{label}</span>
                    <span className="text-sm text-[#e2e2e9] font-medium font-[Inter]">{value}</span>
                  </div>
                ))}
              </div>
            </section>

            {/* Output Artifacts */}
            <section className="bg-[#1b2024] p-6 rounded-xl">
              <h3 className="font-[Space_Grotesk] font-bold text-base mb-5 flex items-center gap-2 text-[#e2e2e9]">
                <span className="material-symbols-outlined text-[#b7c4ff]" style={{ fontSize: 18 }}>inventory_2</span>
                Output Artifacts
              </h3>
              <ul className="space-y-4">
                {module.output_formats.map((fmt) => (
                  <li key={fmt} className="flex items-start gap-3 group cursor-default">
                    <div className="w-8 h-8 rounded bg-[#252a2e] flex items-center justify-center shrink-0 group-hover:bg-[#b7c4ff] transition-colors">
                      <span className="material-symbols-outlined text-[#8d9199] group-hover:text-[#001557] transition-colors" style={{ fontSize: 15 }}>
                        {OUTPUT_ICONS[fmt] ?? 'draft'}
                      </span>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-[#e2e2e9] font-[Inter]">{fmt}</p>
                      <p className="text-[10px] text-[#8d9199] font-[Inter] mt-0.5">
                        {OUTPUT_DESCRIPTIONS[fmt] ?? `${fmt} output file`}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </section>

            {/* CTA — gradient card */}
            <div className="bg-gradient-to-br from-[#003ec5] to-[#5203d5] p-6 rounded-xl relative overflow-hidden">
              <div className="relative z-10">
                <h4 className="font-[Space_Grotesk] font-bold text-white mb-2">Automate this step?</h4>
                <p className="text-white/70 text-xs font-[Inter] mb-5 leading-relaxed">
                  Add this module to a pipeline for high-throughput batched analysis.
                </p>
                <button
                  onClick={() => navigate('/pipelines')}
                  className="bg-white text-[#003ec5] px-4 py-2 rounded-full font-bold text-[10px] uppercase tracking-widest hover:scale-105 transition-transform font-[Inter]"
                >
                  Open Pipeline Builder
                </button>
              </div>
              <div className="absolute -right-8 -bottom-8 opacity-15 pointer-events-none">
                <span className="material-symbols-outlined text-white" style={{ fontSize: 140 }}>hexagon</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
