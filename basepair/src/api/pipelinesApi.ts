import type { Pipeline } from '../types/pipeline';
import type { PaginatedResponse } from '../types/common';

const MOCK_PIPELINES: Pipeline[] = [
  {
    id: 'p-001',
    name: 'WGS Variant Calling Flow',
    version: '2.4.0',
    description: 'End-to-end whole genome sequencing pipeline for germline variant discovery. Validated for clinical-grade CLIA-ready workflows. Covers QC, alignment, duplicate marking, BQSR, and variant calling.',
    steps: [
      { order: 1, module_id: 'm-003', module_name: 'FastQC', description: 'Quality control of raw reads — adapter content, per-base quality, duplication rate' },
      { order: 2, module_id: 'm-001', module_name: 'BWA-MEM', description: 'Align paired-end reads to reference genome (hg38/GRCh37)' },
      { order: 3, module_id: 'm-004', module_name: 'Picard MarkDuplicates', description: 'Identify and flag PCR/optical duplicates to prevent variant calling bias' },
      { order: 4, module_id: 'm-002', module_name: 'GATK HaplotypeCaller', description: 'Local haplotype-based SNP and indel calling in GVCF mode' },
      { order: 5, module_id: 'm-005', module_name: 'SnpEff', description: 'Annotate variants with gene context, amino acid changes, and functional impact' },
    ],
    genome_references: ['hg38', 'GRCh37'],
    input_sample_types: ['FASTQ', 'paired-end'],
    estimated_runtime_minutes: 240,
    resources: { vcpus: 16, memory_gb: 64, storage_gb: 500 },
    maintainer: 'Genomics Core Team',
    created_at: '2026-01-15T00:00:00Z',
    updated_at: '2026-03-01T00:00:00Z',
  },
  {
    id: 'p-002',
    name: 'RNA-seq Expression Analysis',
    version: '1.3.0',
    description: 'Differential gene expression pipeline using STAR aligner for splice-aware mapping and transcript quantification. Suitable for bulk RNA-seq from human or mouse tissue.',
    steps: [
      { order: 1, module_id: 'm-003', module_name: 'FastQC', description: 'Quality control of raw reads' },
      { order: 2, module_id: 'm-006', module_name: 'STAR Aligner', description: 'Splice-aware alignment to transcriptome reference' },
      { order: 3, module_id: 'm-004', module_name: 'Picard MarkDuplicates', description: 'Mark duplicates prior to quantification' },
    ],
    genome_references: ['hg38', 'mm10'],
    input_sample_types: ['FASTQ', 'paired-end', 'single-end'],
    estimated_runtime_minutes: 120,
    resources: { vcpus: 8, memory_gb: 48, storage_gb: 200 },
    maintainer: 'Transcriptomics Team',
    created_at: '2026-01-20T00:00:00Z',
    updated_at: '2026-02-15T00:00:00Z',
  },
  {
    id: 'p-003',
    name: 'Tumor Somatic Variant Detection',
    version: '3.1.0',
    description: 'Somatic mutation calling pipeline for tumor-normal paired samples. Optimized to distinguish true somatic variants from germline noise and sequencing artifacts.',
    steps: [
      { order: 1, module_id: 'm-003', module_name: 'FastQC', description: 'QC both tumor and normal FASTQ files' },
      { order: 2, module_id: 'm-001', module_name: 'BWA-MEM', description: 'Align tumor and normal reads independently' },
      { order: 3, module_id: 'm-004', module_name: 'Picard MarkDuplicates', description: 'Remove PCR duplicates from both BAMs' },
      { order: 4, module_id: 'm-002', module_name: 'GATK HaplotypeCaller', description: 'Somatic variant calling in tumor-normal mode' },
    ],
    genome_references: ['hg38'],
    input_sample_types: ['FASTQ', 'paired-end', 'tumor-normal'],
    estimated_runtime_minutes: 360,
    resources: { vcpus: 32, memory_gb: 128, storage_gb: 1000 },
    maintainer: 'Oncogenomics Team',
    created_at: '2026-02-01T00:00:00Z',
    updated_at: '2026-03-10T00:00:00Z',
  },
  {
    id: 'p-004',
    name: 'ATAC-seq Peak Calling',
    version: '1.0.0',
    description: 'Chromatin accessibility profiling using ATAC-seq. Identifies open chromatin regions (peaks) associated with active regulatory elements.',
    steps: [
      { order: 1, module_id: 'm-003', module_name: 'FastQC', description: 'QC raw reads, check for Tn5 insertion site bias' },
      { order: 2, module_id: 'm-001', module_name: 'BWA-MEM', description: 'Align to reference, excluding mitochondrial reads' },
      { order: 3, module_id: 'm-004', module_name: 'Picard MarkDuplicates', description: 'Remove PCR duplicates — critical for ATAC-seq accuracy' },
    ],
    genome_references: ['hg38', 'mm10'],
    input_sample_types: ['FASTQ', 'paired-end'],
    estimated_runtime_minutes: 90,
    resources: { vcpus: 8, memory_gb: 32, storage_gb: 150 },
    maintainer: 'Epigenomics Team',
    created_at: '2026-02-10T00:00:00Z',
    updated_at: '2026-03-05T00:00:00Z',
  },
];

export const pipelinesApi = {
  list: async (): Promise<PaginatedResponse<Pipeline>> => {
    await delay(400);
    return { count: MOCK_PIPELINES.length, next: null, previous: null, results: MOCK_PIPELINES };
  },

  get: async (id: string): Promise<Pipeline> => {
    await delay(300);
    const pipeline = MOCK_PIPELINES.find((p) => p.id === id);
    if (!pipeline) throw { message: 'Pipeline not found', status: 404 };
    return pipeline;
  },
};

function delay(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}
