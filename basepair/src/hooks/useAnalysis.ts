import { useState, useEffect, useCallback } from 'react';
import { analysisApi } from '../api/analysisApi';
import type { AnalysisJob, CreateAnalysisPayload } from '../types/analysis';
import { usePolling } from './usePolling';

export function useAnalysisList() {
  const [jobs, setJobs] = useState<AnalysisJob[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    analysisApi.list()
      .then((res) => setJobs(res.results))
      .catch((e: { message: string }) => setError(e.message || 'Failed to load jobs'))
      .finally(() => setLoading(false));
  }, []);

  return { jobs, loading, error };
}

export function useAnalysisJob(id: string) {
  const [job, setJob] = useState<AnalysisJob | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchJob = useCallback(async () => {
    try {
      const result = await analysisApi.get(id);
      setJob(result);
    } catch (e: unknown) {
      setError((e as { message: string }).message || 'Failed to load job');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => { fetchJob(); }, [fetchJob]);

  const isDone = job?.status === 'completed' || job?.status === 'failed';
  usePolling(fetchJob, 3000, isDone || loading || !!error);

  return { job, loading, error };
}

export function useCreateAnalysis() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const createJob = async (payload: CreateAnalysisPayload): Promise<AnalysisJob | null> => {
    try {
      setLoading(true);
      setError(null);
      return await analysisApi.create(payload);
    } catch (e: unknown) {
      setError((e as { message: string }).message || 'Failed to create analysis');
      return null;
    } finally {
      setLoading(false);
    }
  };

  return { createJob, loading, error };
}
