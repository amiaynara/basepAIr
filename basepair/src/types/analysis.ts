import type { Status } from './common';

export interface OutputFile {
  id: string;
  name: string;
  size_bytes: number;
  type: string;
  download_url: string;
  created_at: string;
}

export interface StepProgress {
  step_order: number;
  module_name: string;
  status: Status;
  started_at?: string;
  completed_at?: string;
}

export interface AnalysisJob {
  id: string;
  name: string;
  status: Status;
  pipeline_id: string;
  pipeline_name: string;
  sample_ids: string[];
  sample_names: string[];
  progress: number;
  step_progress: StepProgress[];
  created_at: string;
  updated_at: string;
  output_files?: OutputFile[];
  error_message?: string;
}

export interface CreateAnalysisPayload {
  name: string;
  pipeline_id: string;
  sample_ids: string[];
}
