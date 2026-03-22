import { useState, useEffect } from 'react';
import { samplesApi } from '../api/samplesApi';
import type { Sample } from '../types/sample';

export function useSamples() {
  const [samples, setSamples] = useState<Sample[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchSamples = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await samplesApi.list();
      setSamples(res.results);
    } catch (e: unknown) {
      setError((e as { message: string }).message || 'Failed to load samples');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchSamples(); }, []);

  return { samples, loading, error, refetch: fetchSamples };
}

export function useSample(id: string) {
  const [sample, setSample] = useState<Sample | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    samplesApi.get(id)
      .then(setSample)
      .catch((e: { message: string }) => setError(e.message || 'Failed to load sample'))
      .finally(() => setLoading(false));
  }, [id]);

  return { sample, loading, error };
}
