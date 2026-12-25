import { useCallback, useEffect, useState } from "react";
import { getJSON, type RequestOptions } from "../api/client";

const cache = new Map<string, unknown>();

export type ApiState<T> = {
  data: T | null;
  error: Error | null;
  loading: boolean;
  waking: boolean;
  retry: () => void;
};

export function useApi<T>(path: string, options: RequestOptions = {}): ApiState<T> {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<Error | null>(null);
  const [loading, setLoading] = useState(true);
  const [waking, setWaking] = useState(false);
  const [attempt, setAttempt] = useState(0);

  const retry = useCallback(() => setAttempt((value) => value + 1), []);

  useEffect(() => {
    let active = true;
    const cached = cache.get(path) as T | undefined;
    if (cached !== undefined) {
      setData(cached);
      setLoading(false);
      return () => { active = false; };
    }
    setLoading(true);
    setError(null);
    setWaking(false);
    getJSON<T>(path, { ...options, onWaking: () => active && setWaking(true) })
      .then((result) => { cache.set(path, result); if (active) setData(result); })
      .catch((reason: unknown) => {
        if (active) setError(reason instanceof Error ? reason : new Error("Request failed"));
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [path, attempt]);

  return { data, error, loading, waking, retry };
}
