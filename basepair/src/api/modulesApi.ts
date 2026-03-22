import type { Module } from '../types/module';
import type { PaginatedResponse } from '../types/common';

const MOCK_MODULES: Module[] = [
  {
    id: 'm-001',
    name: 'BWA-MEM',
    version: '0.7.17',
    tool_name: 'BWA 0.7.17',
    description: 'Burrows-Wheeler Aligner for mapping low-divergent sequences against a large reference genome. Optimized for reads 70bp–1Mbp.',
    category: 'alignment',
    parameters: [
      { name: 'threads', type: 'number', default: 8, description: 'Number of parallel threads' },
      { name: 'mark_shorter_splits', type: 'boolean', default: true, description: 'Mark shorter split hits as secondary (flag 0x100)' },
      { name: 'min_seed_length', type: 'number', default: 19, description: 'Minimum seed length (matches shorter than this are discarded)' },
    ],
    input_formats: ['FASTQ'],
    output_formats: ['BAM'],
    resources: { vcpus: 8, memory_gb: 16, typical_runtime_minutes: 90 },
    used_in_pipeline_ids: ['p-001', 'p-003', 'p-004'],
    created_at: '2026-01-01T00:00:00Z',
    updated_at: '2026-01-01T00:00:00Z',
  },
  {
    id: 'm-002',
    name: 'GATK HaplotypeCaller',
    version: '4.4.0',
    tool_name: 'GATK 4.4.0.0',
    description: 'Calls germline SNPs and indels via local de-novo assembly of haplotypes in an active region. Supports single-sample GVCF mode for joint genotyping.',
    category: 'variant-calling',
    parameters: [
      { name: 'emit_ref_confidence', type: 'select', default: 'GVCF', description: 'Reference confidence mode', options: ['NONE', 'BP_RESOLUTION', 'GVCF'] },
      { name: 'min_base_quality_score', type: 'number', default: 10, description: 'Minimum base quality score threshold for inclusion' },
      { name: 'standard_min_confidence_threshold', type: 'number', default: 30, description: 'Phred-scaled confidence threshold for variant calls' },
    ],
    input_formats: ['BAM'],
    output_formats: ['VCF', 'GVCF'],
    resources: { vcpus: 4, memory_gb: 8, typical_runtime_minutes: 60 },
    used_in_pipeline_ids: ['p-001', 'p-003'],
    created_at: '2026-01-01T00:00:00Z',
    updated_at: '2026-01-01T00:00:00Z',
  },
  {
    id: 'm-003',
    name: 'FastQC',
    version: '0.12.1',
    tool_name: 'FastQC 0.12.1',
    description: 'Quality control checks on raw sequence data. Reports per-base quality, GC content, adapter contamination, and sequence duplication levels.',
    category: 'qc',
    parameters: [
      { name: 'threads', type: 'number', default: 4, description: 'Number of threads' },
      { name: 'extract', type: 'boolean', default: true, description: 'Extract the output zip file' },
      { name: 'min_length', type: 'number', default: 0, description: 'Discard reads shorter than this length (0 = no filter)' },
    ],
    input_formats: ['FASTQ', 'BAM'],
    output_formats: ['HTML', 'ZIP'],
    resources: { vcpus: 4, memory_gb: 2, typical_runtime_minutes: 15 },
    used_in_pipeline_ids: ['p-001', 'p-002', 'p-003', 'p-004'],
    created_at: '2026-01-01T00:00:00Z',
    updated_at: '2026-01-01T00:00:00Z',
  },
  {
    id: 'm-004',
    name: 'Picard MarkDuplicates',
    version: '3.1.1',
    tool_name: 'Picard 3.1.1',
    description: 'Identifies duplicate reads originating from a single fragment of DNA. PCR duplicates can introduce bias in variant calling and coverage metrics.',
    category: 'qc',
    parameters: [
      { name: 'remove_duplicates', type: 'boolean', default: false, description: 'Remove duplicates instead of just marking them' },
      { name: 'validation_stringency', type: 'select', default: 'STRICT', description: 'SAM validation stringency', options: ['STRICT', 'LENIENT', 'SILENT'] },
      { name: 'optical_duplicate_pixel_distance', type: 'number', default: 100, description: 'Max offset between optical duplicate clusters' },
    ],
    input_formats: ['BAM'],
    output_formats: ['BAM'],
    resources: { vcpus: 2, memory_gb: 8, typical_runtime_minutes: 30 },
    used_in_pipeline_ids: ['p-001', 'p-002', 'p-003', 'p-004'],
    created_at: '2026-01-01T00:00:00Z',
    updated_at: '2026-01-01T00:00:00Z',
  },
  {
    id: 'm-005',
    name: 'SnpEff',
    version: '5.2',
    tool_name: 'SnpEff 5.2',
    description: 'Genetic variant annotation and functional effect prediction. Annotates variants with gene names, transcript IDs, amino acid changes, and predicted impact (HIGH/MODERATE/LOW).',
    category: 'annotation',
    parameters: [
      { name: 'genome_version', type: 'string', default: 'hg38', description: 'Reference genome version for annotation database' },
      { name: 'canon', type: 'boolean', default: true, description: 'Only use canonical transcripts' },
      { name: 'verbose', type: 'boolean', default: false, description: 'Verbose output for debugging' },
    ],
    input_formats: ['VCF'],
    output_formats: ['VCF'],
    resources: { vcpus: 2, memory_gb: 4, typical_runtime_minutes: 20 },
    used_in_pipeline_ids: ['p-001'],
    created_at: '2026-01-01T00:00:00Z',
    updated_at: '2026-01-01T00:00:00Z',
  },
  {
    id: 'm-006',
    name: 'STAR Aligner',
    version: '2.7.11',
    tool_name: 'STAR 2.7.11a',
    description: 'Spliced Transcripts Alignment to a Reference. Designed for RNA-seq data with support for splice junctions, fusion gene detection, and novel transcript discovery.',
    category: 'alignment',
    parameters: [
      { name: 'run_threads_n', type: 'number', default: 8, description: 'Number of threads' },
      { name: 'out_sam_type', type: 'select', default: 'BAM SortedByCoordinate', description: 'Output SAM type', options: ['BAM SortedByCoordinate', 'BAM Unsorted', 'SAM'] },
      { name: 'out_filter_mismatch_n_max', type: 'number', default: 10, description: 'Maximum number of mismatches per read pair' },
    ],
    input_formats: ['FASTQ'],
    output_formats: ['BAM'],
    resources: { vcpus: 8, memory_gb: 32, typical_runtime_minutes: 45 },
    used_in_pipeline_ids: ['p-002'],
    created_at: '2026-01-01T00:00:00Z',
    updated_at: '2026-01-01T00:00:00Z',
  },
];

export const modulesApi = {
  list: async (): Promise<PaginatedResponse<Module>> => {
    await delay(400);
    return { count: MOCK_MODULES.length, next: null, previous: null, results: MOCK_MODULES };
  },

  get: async (id: string): Promise<Module> => {
    await delay(300);
    const module = MOCK_MODULES.find((m) => m.id === id);
    if (!module) throw { message: 'Module not found', status: 404 };
    return module;
  },
};

function delay(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}
