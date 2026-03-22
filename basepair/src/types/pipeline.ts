export interface PipelineStep {
  order: number;
  module_id: string;
  module_name: string;
  description: string;
}

export interface PipelineResources {
  vcpus: number;
  memory_gb: number;
  storage_gb: number;
}

export interface Pipeline {
  id: string;
  name: string;
  version: string;
  description: string;
  steps: PipelineStep[];
  genome_references: string[];
  input_sample_types: string[];   // e.g. ['FASTQ', 'paired-end']
  estimated_runtime_minutes: number;
  resources: PipelineResources;
  maintainer: string;
  created_at: string;
  updated_at: string;
}
