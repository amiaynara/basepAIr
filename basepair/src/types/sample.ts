export type SampleStatus = 'queued' | 'processing' | 'sequenced' | 'failed';
export type SampleType = 'FASTQ' | 'VCF' | 'BAM' | 'CSV' | 'TXT';

export interface Sample {
  id: string;
  name: string;
  type: SampleType;
  status: SampleStatus;
  size_bytes: number;
  genome_reference: string;
  project_id: string;
  created_at: string;
  updated_at: string;
  metadata?: Record<string, string>;
}
