import pg from "pg";
import { config } from "../config.js";

const { Pool } = pg;

export const pool = new Pool({
  // Render deployments may provide the pooled URL or only the direct Neon URL.
  // Use the pooled connection when available, with the direct URL as fallback.
  connectionString: config.databaseUrl ?? config.databaseUrlDirect,
  ssl: config.databaseUrl ?? config.databaseUrlDirect ? { rejectUnauthorized: false } : undefined,
  max: 3,
  idleTimeoutMillis: 30_000,
  connectionTimeoutMillis: 10_000,
});

function isRetryableConnectionError(error: unknown): boolean {
  if (!(error instanceof Error)) return false;
  const code = "code" in error ? String(error.code).toLowerCase() : "";
  const message = error.message.toLowerCase();
  const haystack = `${code} ${message}`;
  if (
    haystack.includes("terminating connection") ||
    haystack.includes("connection terminated") ||
    haystack.includes("timeout") ||
    haystack.includes("timedout") ||
    haystack.includes("econnreset") ||
    haystack.includes("econnrefused") ||
    haystack.includes("etimedout") ||
    haystack.includes("the database system is starting up")
  ) {
    return true;
  }
  if ("errors" in error && Array.isArray(error.errors)) {
    return error.errors.some((inner) => isRetryableConnectionError(inner));
  }
  return false;
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function queryWithRetry<T extends pg.QueryResultRow>(
  text: string,
  values: unknown[] = [],
  retries = 1,
): Promise<pg.QueryResult<T>> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= retries; attempt += 1) {
    try {
      return await pool.query<T>(text, values);
    } catch (error) {
      lastError = error;
      if (attempt === retries || !isRetryableConnectionError(error)) {
        throw error;
      }
      await delay(1500);
    }
  }
  throw lastError;
}
