import type { OutputFile } from '../../types/analysis';
import { formatFileSize } from '../../utils/formatFileSize';
import { formatDateTime } from '../../utils/formatDate';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';

export function OutputFileList({ files }: { files: OutputFile[] }) {
  return (
    <div className="space-y-2">
      {files.map((file) => (
        <div
          key={file.id}
          className="flex items-center gap-4 bg-[#252a2e] rounded-lg px-4 py-3"
        >
          <span className="material-symbols-outlined text-[#b7c4ff] text-xl shrink-0">description</span>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-[#e2e2e9] font-[Inter] truncate">{file.name}</p>
            <p className="text-xs text-[#8d9199] font-[Inter]">
              {formatFileSize(file.size_bytes)} · {formatDateTime(file.created_at)}
            </p>
          </div>
          <Badge variant="default">{file.type}</Badge>
          <Button
            variant="ghost"
            size="sm"
            icon="download"
            onClick={() => window.open(file.download_url, '_blank')}
          >
            Download
          </Button>
        </div>
      ))}
    </div>
  );
}
