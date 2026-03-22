import type { AnalysisJob, CreateAnalysisPayload } from '../types/analysis';
import type { PaginatedResponse } from '../types/common';

// In-memory store for mock analysis jobs
const MOCK_JOBS: AnalysisJob[] = [
  {
    id: 'job-001',
    name: 'WGS Run — HG002 Batch',
    status: 'completed',
    pipeline_id: 'p-001',
    pipeline_name: 'WGS Variant Calling Flow',
    sample_ids: ['s-001'],
    sample_names: ['HG002_FASTQ_R1'],
    progress: 100,
    step_progress: [
      { step_order: 1, module_name: 'FastQC', status: 'completed', started_at: '2026-03-20T10:00:00Z', completed_at: '2026-03-20T10:30:00Z' },
      { step_order: 2, module_name: 'BWA-MEM', status: 'completed', started_at: '2026-03-20T10:30:00Z', completed_at: '2026-03-20T12:00:00Z' },
      { step_order: 3, module_name: 'Picard MarkDuplicates', status: 'completed', started_at: '2026-03-20T12:00:00Z', completed_at: '2026-03-20T12:45:00Z' },
      { step_order: 4, module_name: 'GATK HaplotypeCaller', status: 'completed', started_at: '2026-03-20T12:45:00Z', completed_at: '2026-03-20T14:00:00Z' },
      { step_order: 5, module_name: 'SnpEff', status: 'completed', started_at: '2026-03-20T14:00:00Z', completed_at: '2026-03-20T14:30:00Z' },
    ],
    created_at: '2026-03-20T10:00:00Z',
    updated_at: '2026-03-20T14:30:00Z',
    output_files: [
      { id: 'f-001', name: 'HG002_variants.vcf.gz', size_bytes: 45_000_000, type: 'VCF', download_url: '#', created_at: '2026-03-20T14:30:00Z' },
      { id: 'f-002', name: 'HG002_aligned.bam', size_bytes: 8_200_000_000, type: 'BAM', download_url: '#', created_at: '2026-03-20T14:30:00Z' },
      { id: 'f-003', name: 'HG002_qc_report.html', size_bytes: 1_200_000, type: 'HTML', download_url: '#', created_at: '2026-03-20T14:30:00Z' },
    ],
  },
  {
    id: 'job-002',
    name: 'TCGA Tumor Somatic Analysis',
    status: 'running',
    pipeline_id: 'p-003',
    pipeline_name: 'Tumor Somatic Variant Detection',
    sample_ids: ['s-002'],
    sample_names: ['TCGA_WES_Tumor_01'],
    progress: 45,
    step_progress: [
      { step_order: 1, module_name: 'FastQC', status: 'completed', started_at: '2026-03-21T08:00:00Z', completed_at: '2026-03-21T08:30:00Z' },
      { step_order: 2, module_name: 'BWA-MEM', status: 'running', started_at: '2026-03-21T08:30:00Z' },
      { step_order: 3, module_name: 'Picard MarkDuplicates', status: 'pending' },
      { step_order: 4, module_name: 'GATK HaplotypeCaller', status: 'pending' },
    ],
    created_at: '2026-03-21T08:00:00Z',
    updated_at: '2026-03-21T09:30:00Z',
  },
];

// Simulate progressive status for newly created jobs
const JOB_STATUS_PROGRESSION: Record<string, { progress: number; tick: number }> = {};

export const analysisApi = {
  list: async (): Promise<PaginatedResponse<AnalysisJob>> => {
    await delay(400);
    return { count: MOCK_JOBS.length, next: null, previous: null, results: [...MOCK_JOBS] };
  },

  get: async (id: string): Promise<AnalysisJob> => {
    await delay(300);
    const job = MOCK_JOBS.find((j) => j.id === id);
    if (!job) throw { message: 'Analysis job not found', status: 404 };

    // Simulate progress for running jobs
    if (job.status === 'running' && JOB_STATUS_PROGRESSION[id] !== undefined) {
      const state = JOB_STATUS_PROGRESSION[id];
      state.tick++;
      state.progress = Math.min(state.progress + 8, 100);
      job.progress = state.progress;
      if (state.progress >= 100) {
        job.status = 'completed';
        job.output_files = [
          { id: `f-${id}-1`, name: 'output_variants.vcf.gz', size_bytes: 32_000_000, type: 'VCF', download_url: '#', created_at: new Date().toISOString() },
          { id: `f-${id}-2`, name: 'output_report.html', size_bytes: 900_000, type: 'HTML', download_url: '#', created_at: new Date().toISOString() },
        ];
      }
    }

    return { ...job };
  },

  create: async (payload: CreateAnalysisPayload): Promise<AnalysisJob> => {
    await delay(600);
    const id = `job-${Date.now()}`;
    const newJob: AnalysisJob = {
      id,
      name: payload.name,
      status: 'pending',
      pipeline_id: payload.pipeline_id,
      pipeline_name: 'Selected Pipeline',
      sample_ids: payload.sample_ids,
      sample_names: payload.sample_ids.map((sid) => `Sample ${sid}`),
      progress: 0,
      step_progress: [],
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    MOCK_JOBS.push(newJob);

    // Kick off simulated progression
    JOB_STATUS_PROGRESSION[id] = { progress: 0, tick: 0 };
    setTimeout(() => {
      newJob.status = 'running';
    }, 2000);

    return newJob;
  },
};

function delay(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}
