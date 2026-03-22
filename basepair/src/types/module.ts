export type ModuleCategory = 'alignment' | 'variant-calling' | 'qc' | 'annotation' | 'expression';

export interface ModuleParameter {
  name: string;
  type: 'string' | 'number' | 'boolean' | 'select';
  default: string | number | boolean;
  description: string;
  options?: string[];
}

export interface ModuleResources {
  vcpus: number;
  memory_gb: number;
  typical_runtime_minutes: number;
}

export interface Module {
  id: string;
  name: string;
  version: string;
  description: string;
  category: ModuleCategory;
  tool_name: string;           // underlying bioinformatics tool (e.g. "BWA 0.7.17")
  parameters: ModuleParameter[];
  input_formats: string[];
  output_formats: string[];
  resources: ModuleResources;
  used_in_pipeline_ids: string[];
  created_at: string;
  updated_at: string;
}
