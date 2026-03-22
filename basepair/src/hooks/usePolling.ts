import { useEffect, useRef } from 'react';

/**
 * Generic polling hook. Calls `fn` every `intervalMs` until `shouldStop` returns true.
 * Compatible with future WebSocket replacement — only the API layer changes.
 */
export function usePolling(
  fn: () => void,
  intervalMs: number,
  shouldStop: boolean
) {
  const fnRef = useRef(fn);
  fnRef.current = fn;

  useEffect(() => {
    if (shouldStop) return;
    const id = setInterval(() => fnRef.current(), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs, shouldStop]);
}
