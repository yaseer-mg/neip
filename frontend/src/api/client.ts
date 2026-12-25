import type { HealthResponse } from "../types/api";

// Use the current origin by default. Vite proxies /api to the local backend in
// development, and a deployed frontend can use VITE_API_URL for a separate API.
const configuredApiUrl = (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, "");
export const apiUrl = configuredApiUrl || (import.meta.env.PROD ? "https://neip-qg6i.onrender.com" : "");

export type RequestOptions = {
  timeoutMs?: number;
  retries?: number;
  onWaking?: () => void;
  token?: string;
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
      const response = await fetch(`${apiUrl}${path}`, { signal: controller.signal, headers: options.token ? { Authorization: `Bearer ${options.token}` } : undefined });
      if (!response.ok) {
        if (response.status === 401) throw new Error("Your session has expired. Please sign in again.");
        if (response.status === 413) throw new Error("The selected file is larger than the 5 MB limit.");
        if (response.status === 400) {
          const body = await response.json().catch(() => null) as { error?: { message?: string } } | null;
          throw new Error(body?.error?.message ?? "The request was not valid.");
        }
        throw new Error(`API request failed (${response.status})`);
      }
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

export async function postJSON<T>(path: string, body: unknown, token?: string): Promise<T> {
  const response = await fetch(`${apiUrl}${path}`, { method: "POST", headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) }, body: JSON.stringify(body) });
  if (!response.ok) throw new Error(`API request failed (${response.status})`);
  return response.json() as Promise<T>;
}

export function getHealth(): Promise<HealthResponse> {
  return getJSON<HealthResponse>("/api/health");
}
