import { useState, useRef } from 'react';
import { Modal } from '../../components/ui/Modal';
import { Button } from '../../components/ui/Button';
import { ProgressBar } from '../../components/ui/ProgressBar';
import { formatFileSize } from '../../utils/formatFileSize';
import { uploadService } from '../../services/uploadService';

interface SampleUploadModalProps {
  open: boolean;
  onClose: () => void;
  onUploaded: () => void;
}

const ALLOWED_EXTENSIONS = ['fastq', 'fastq.gz', 'vcf', 'vcf.gz', 'bam', 'csv', 'txt'];

interface FileEntry {
  file: File;
  progress: number;
  done: boolean;
  error?: string;
}

export function SampleUploadModal({ open, onClose, onUploaded }: SampleUploadModalProps) {
  const [files, setFiles] = useState<FileEntry[]>([]);
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const addFiles = (newFiles: File[]) => {
    setFiles((prev) => [
      ...prev,
      ...newFiles.map((f) => ({ file: f, progress: 0, done: false })),
    ]);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    addFiles(Array.from(e.dataTransfer.files));
  };

  const handleUpload = async () => {
    if (files.length === 0) return;
    setUploading(true);

    await Promise.all(
      files.map((entry, i) =>
        uploadService.upload(entry.file, (p) => {
          setFiles((prev) => {
            const next = [...prev];
            next[i] = { ...next[i], progress: p.percent };
            return next;
          });
        }).then(() => {
          setFiles((prev) => {
            const next = [...prev];
            next[i] = { ...next[i], done: true, progress: 100 };
            return next;
          });
        }).catch(() => {
          setFiles((prev) => {
            const next = [...prev];
            next[i] = { ...next[i], error: 'Upload failed' };
            return next;
          });
        })
      )
    );

    setUploading(false);
    onUploaded();
    setFiles([]);
    onClose();
  };

  const handleClose = () => {
    if (!uploading) { setFiles([]); onClose(); }
  };

  return (
    <Modal open={open} onClose={handleClose} title="Upload Genomic Samples" size="lg">
      {/* Drop zone */}
      <div
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
        className={`
          border-2 border-dashed rounded-lg p-10 text-center cursor-pointer transition-colors
          ${dragging ? 'border-[#b7c4ff] bg-[#b7c4ff]/5' : 'border-[#434653] hover:border-[#b7c4ff]/50 hover:bg-[#252a2e]/50'}
        `}
      >
        <span className="material-symbols-outlined text-[#3cd7ff] block mb-3" style={{ fontSize: 40 }}>
          cloud_upload
        </span>
        <p className="text-sm font-medium text-[#e2e2e9] font-[Inter]">
          Drag & drop files here, or <span className="text-[#b7c4ff]">browse</span>
        </p>
        <p className="mt-1 text-xs text-[#8d9199] font-[Inter]">
          Supported: {ALLOWED_EXTENSIONS.join(', ')}
        </p>
        <input
          ref={inputRef}
          type="file"
          multiple
          className="hidden"
          onChange={(e) => addFiles(Array.from(e.target.files ?? []))}
        />
      </div>

      {/* File list */}
      {files.length > 0 && (
        <div className="mt-4 space-y-2">
          {files.map((entry, i) => (
            <div key={i} className="flex items-center gap-3 bg-[#252a2e] rounded-lg px-3 py-2.5">
              <span className="material-symbols-outlined text-[#b7c4ff] text-base">description</span>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-[#e2e2e9] font-[Inter] truncate">{entry.file.name}</p>
                <p className="text-xs text-[#8d9199]">{formatFileSize(entry.file.size)}</p>
                {uploading && !entry.done && (
                  <ProgressBar value={entry.progress} className="mt-1" />
                )}
              </div>
              {entry.done && <span className="material-symbols-outlined text-[#6dd58c] text-base">check_circle</span>}
              {entry.error && <span className="material-symbols-outlined text-[#ffb4ab] text-base">error</span>}
              {!uploading && (
                <button onClick={() => setFiles((f) => f.filter((_, j) => j !== i))} className="text-[#8d9199] hover:text-[#ffb4ab] transition-colors">
                  <span className="material-symbols-outlined text-base">delete</span>
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Security notice */}
      <div className="mt-4 flex items-center gap-2 bg-[#004e5f]/30 rounded-lg px-3 py-2">
        <span className="material-symbols-outlined text-[#3cd7ff] text-base">shield</span>
        <p className="text-xs text-[#c4c6d0] font-[Inter]">
          Files are encrypted in transit and at rest (AES-256). SOC2 compliant.
        </p>
      </div>

      <div className="mt-5 flex justify-end gap-2">
        <Button variant="ghost" onClick={handleClose} disabled={uploading}>Cancel</Button>
        <Button
          variant="primary"
          onClick={handleUpload}
          disabled={files.length === 0}
          loading={uploading}
          icon="upload"
        >
          Upload {files.length > 0 ? `(${files.length})` : ''}
        </Button>
      </div>
    </Modal>
  );
}
