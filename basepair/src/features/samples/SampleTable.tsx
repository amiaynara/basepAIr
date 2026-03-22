import { useNavigate } from 'react-router-dom';
import type { Sample } from '../../types/sample';
import { Badge, StatusDot } from '../../components/ui/Badge';
import { formatFileSize } from '../../utils/formatFileSize';
import { formatDate } from '../../utils/formatDate';

interface SampleTableProps {
  samples: Sample[];
}

export function SampleTable({ samples }: SampleTableProps) {
  const navigate = useNavigate();

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm font-[Inter]">
        <thead>
          <tr className="text-left text-xs text-[#8d9199] uppercase tracking-wider border-b border-[#434653]/40">
            <th className="pb-3 pr-4 font-medium">Name</th>
            <th className="pb-3 pr-4 font-medium">Type</th>
            <th className="pb-3 pr-4 font-medium">Status</th>
            <th className="pb-3 pr-4 font-medium">Size</th>
            <th className="pb-3 pr-4 font-medium">Reference</th>
            <th className="pb-3 font-medium">Created</th>
          </tr>
        </thead>
        <tbody>
          {samples.map((sample) => (
            <tr
              key={sample.id}
              onClick={() => navigate(`/samples/${sample.id}`)}
              className="border-b border-[#434653]/20 hover:bg-[#252a2e]/60 cursor-pointer transition-colors group"
            >
              <td className="py-3.5 pr-4">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-[#8d9199] text-base">biotech</span>
                  <span className="text-[#e2e2e9] group-hover:text-[#b7c4ff] transition-colors font-medium">
                    {sample.name}
                  </span>
                </div>
              </td>
              <td className="py-3.5 pr-4">
                <Badge variant="default">{sample.type}</Badge>
              </td>
              <td className="py-3.5 pr-4">
                <Badge variant={sample.status}>
                  <StatusDot status={sample.status} />
                  {sample.status}
                </Badge>
              </td>
              <td className="py-3.5 pr-4 text-[#c4c6d0]">{formatFileSize(sample.size_bytes)}</td>
              <td className="py-3.5 pr-4 text-[#c4c6d0]">{sample.genome_reference}</td>
              <td className="py-3.5 text-[#8d9199]">{formatDate(sample.created_at)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
