export type Status = 'pending' | 'running' | 'completed' | 'failed';

export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export interface ApiError {
  message: string;
  status: number;
  detail?: string;
}
