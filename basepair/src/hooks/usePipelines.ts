import { useState, useEffect } from 'react';
import { pipelinesApi } from '../api/pipelinesApi';
import type { Pipeline } from '../types/pipeline';

export function usePipelines() {
  const [pipelines, setPipelines] = useState<Pipeline[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    pipelinesApi.list()
      .then((res) => setPipelines(res.results))
      .catch((e: { message: string }) => setError(e.message || 'Failed to load pipelines'))
      .finally(() => setLoading(false));
  }, []);

  return { pipelines, loading, error };
}

export function usePipeline(id: string) {
  const [pipeline, setPipeline] = useState<Pipeline | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    pipelinesApi.get(id)
      .then(setPipeline)
      .catch((e: { message: string }) => setError(e.message || 'Failed to load pipeline'))
      .finally(() => setLoading(false));
  }, [id]);

  return { pipeline, loading, error };
}
