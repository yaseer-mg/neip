import pg from "pg";
import { config } from "../config.js";

const { Pool } = pg;

export const pool = new Pool({
  connectionString: config.databaseUrl,
  ssl: config.databaseUrl ? { rejectUnauthorized: false } : undefined,
  max: 3,
  idleTimeoutMillis: 30_000,
  connectionTimeoutMillis: 10_000,
});

function isRetryableConnectionError(error: unknown): boolean {
  if (!(error instanceof Error)) return false;
  const message = error.message.toLowerCase();
  return (
    message.includes("terminating connection") ||
    message.includes("connection terminated") ||
    message.includes("timeout") ||
    message.includes("econnreset") ||
    message.includes("econnrefused") ||
    message.includes("the database system is starting up")
  );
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
