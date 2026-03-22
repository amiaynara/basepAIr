import { useNavigate } from 'react-router-dom';
import type { Module } from '../../types/module';
import { Badge } from '../../components/ui/Badge';

const categoryColors: Record<string, 'primary' | 'secondary' | 'default'> = {
  alignment:       'primary',
  'variant-calling': 'secondary',
  qc:              'default',
  annotation:      'default',
  expression:      'default',
};

interface ModuleTableProps {
  modules: Module[];
}

export function ModuleTable({ modules }: ModuleTableProps) {
  const navigate = useNavigate();

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm font-[Inter]">
        <thead>
          <tr className="text-left text-xs text-[#8d9199] uppercase tracking-wider border-b border-[#434653]/40">
            <th className="pb-3 pr-4 font-medium">Name</th>
            <th className="pb-3 pr-4 font-medium">Description</th>
            <th className="pb-3 pr-4 font-medium">Version</th>
            <th className="pb-3 pr-4 font-medium">Category</th>
            <th className="pb-3 font-medium">I/O</th>
          </tr>
        </thead>
        <tbody>
          {modules.map((mod) => (
            <tr
              key={mod.id}
              onClick={() => navigate(`/modules/${mod.id}`)}
              className="border-b border-[#434653]/20 hover:bg-[#252a2e]/60 cursor-pointer transition-colors group"
            >
              <td className="py-3.5 pr-4">
                <span className="text-[#e2e2e9] group-hover:text-[#b7c4ff] font-medium transition-colors">
                  {mod.name}
                </span>
              </td>
              <td className="py-3.5 pr-4 text-[#8d9199] max-w-xs truncate">{mod.description}</td>
              <td className="py-3.5 pr-4">
                <Badge variant="default">v{mod.version}</Badge>
              </td>
              <td className="py-3.5 pr-4">
                <Badge variant={categoryColors[mod.category] ?? 'default'}>{mod.category}</Badge>
              </td>
              <td className="py-3.5 text-[#c4c6d0] text-xs">
                {mod.input_formats.join(', ')} → {mod.output_formats.join(', ')}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
