import { useState, useEffect } from 'react';
import { modulesApi } from '../api/modulesApi';
import type { Module } from '../types/module';

export function useModules() {
  const [modules, setModules] = useState<Module[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    modulesApi.list()
      .then((res) => setModules(res.results))
      .catch((e: { message: string }) => setError(e.message || 'Failed to load modules'))
      .finally(() => setLoading(false));
  }, []);

  return { modules, loading, error };
}

export function useModule(id: string) {
  const [module, setModule] = useState<Module | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    modulesApi.get(id)
      .then(setModule)
      .catch((e: { message: string }) => setError(e.message || 'Failed to load module'))
      .finally(() => setLoading(false));
  }, [id]);

  return { module, loading, error };
}
