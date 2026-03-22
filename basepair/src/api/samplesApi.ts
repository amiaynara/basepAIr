import type { Sample } from '../types/sample';
import type { PaginatedResponse } from '../types/common';

// Mock data — replace with: import apiClient from './apiClient'; apiClient.get('/samples/')
const MOCK_SAMPLES: Sample[] = [
  {
    id: 's-001',
    name: 'HG002_FASTQ_R1',
    type: 'FASTQ',
    status: 'sequenced',
    size_bytes: 2_400_000_000,
    genome_reference: 'hg38',
    project_id: 'proj-001',
    created_at: '2026-03-20T10:00:00Z',
    updated_at: '2026-03-20T12:00:00Z',
    metadata: { tissue: 'blood', organism: 'human', read_length: '150' },
  },
  {
    id: 's-002',
    name: 'TCGA_WES_Tumor_01',
    type: 'FASTQ',
    status: 'processing',
    size_bytes: 5_100_000_000,
    genome_reference: 'hg38',
    project_id: 'proj-001',
    created_at: '2026-03-21T08:00:00Z',
    updated_at: '2026-03-21T09:30:00Z',
    metadata: { tissue: 'tumor', organism: 'human', read_length: '100' },
  },
  {
    id: 's-003',
    name: 'Sample_VCF_Germline',
    type: 'VCF',
    status: 'queued',
    size_bytes: 120_000_000,
    genome_reference: 'GRCh37',
    project_id: 'proj-001',
    created_at: '2026-03-22T06:00:00Z',
    updated_at: '2026-03-22T06:00:00Z',
    metadata: { tissue: 'saliva', organism: 'human' },
  },
  {
    id: 's-004',
    name: 'RNAseq_Liver_Control',
    type: 'FASTQ',
    status: 'sequenced',
    size_bytes: 3_200_000_000,
    genome_reference: 'hg38',
    project_id: 'proj-001',
    created_at: '2026-03-18T14:00:00Z',
    updated_at: '2026-03-18T16:00:00Z',
    metadata: { tissue: 'liver', organism: 'human', read_length: '150' },
  },
  {
    id: 's-005',
    name: 'ATAC_Seq_Sample_05',
    type: 'BAM',
    status: 'failed',
    size_bytes: 890_000_000,
    genome_reference: 'mm10',
    project_id: 'proj-001',
    created_at: '2026-03-19T11:00:00Z',
    updated_at: '2026-03-19T13:00:00Z',
    metadata: { tissue: 'brain', organism: 'mouse' },
  },
];

export const samplesApi = {
  list: async (): Promise<PaginatedResponse<Sample>> => {
    await delay(400);
    return { count: MOCK_SAMPLES.length, next: null, previous: null, results: MOCK_SAMPLES };
  },

  get: async (id: string): Promise<Sample> => {
    await delay(300);
    const sample = MOCK_SAMPLES.find((s) => s.id === id);
    if (!sample) throw { message: 'Sample not found', status: 404 };
    return sample;
  },

  delete: async (id: string): Promise<void> => {
    await delay(300);
    const idx = MOCK_SAMPLES.findIndex((s) => s.id === id);
    if (idx === -1) throw { message: 'Sample not found', status: 404 };
    MOCK_SAMPLES.splice(idx, 1);
  },
};

function delay(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}
