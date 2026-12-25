import type { HealthResponse } from "../types/api";

const apiUrl = (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, "") ?? "http://localhost:4000";

export type RequestOptions = {
  timeoutMs?: number;
  retries?: number;
  onWaking?: () => void;
};

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function getJSON<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const timeoutMs = options.timeoutMs ?? 15_000;
  const retries = options.retries ?? 5;
  let lastError: unknown;

  for (let attempt = 0; attempt <= retries; attempt += 1) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), timeoutMs);
    const wakingTimer = setTimeout(() => {
      options.onWaking?.();
    }, 4_000);
    try {
      const response = await fetch(`${apiUrl}${path}`, { signal: controller.signal });
      if (!response.ok) throw new Error(`API request failed (${response.status})`);
      return await response.json() as T;
    } catch (error) {
      lastError = error instanceof DOMException && error.name === "AbortError"
        ? new Error("The API request timed out")
        : error;
      if (attempt === retries) throw lastError;
      await wait(Math.min(1_000 * 2 ** attempt, 8_000));
    } finally {
      clearTimeout(timeout);
      clearTimeout(wakingTimer);
    }
  }
  throw lastError ?? new Error("API request failed");
}

export function getHealth(): Promise<HealthResponse> {
  return getJSON<HealthResponse>("/api/health");
}
