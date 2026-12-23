import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import pg from "pg";
import { config } from "../config.js";

const { Pool } = pg;
const dir = path.dirname(fileURLToPath(import.meta.url));
const migrationsDir = path.join(dir, "migrations");

async function main(): Promise<void> {
  const connectionString = config.databaseUrlDirect ?? config.databaseUrl;
  if (!connectionString) {
    throw new Error("DATABASE_URL_DIRECT (or DATABASE_URL) is required");
  }

  const pool = new Pool({
    connectionString,
    ssl: { rejectUnauthorized: false },
    max: 1,
    connectionTimeoutMillis: 6000,
  });

  try {
    let client: pg.PoolClient | null = null;
    for (let attempt = 0; attempt < 10 && !client; attempt += 1) {
      try {
        client = await pool.connect();
      } catch (error) {
        if (attempt === 9) throw error;
        await new Promise((resolve) => setTimeout(resolve, 1500));
      }
    }
    if (!client) throw new Error("Could not connect to database");
    try {
      await client.query(`
        CREATE TABLE IF NOT EXISTS schema_migrations (
          filename TEXT PRIMARY KEY,
          applied_at TIMESTAMPTZ NOT NULL DEFAULT now()
        )
      `);

      const files = (await readdir(migrationsDir))
        .filter((file) => file.endsWith(".sql"))
        .sort();

      const applied = await client.query<{ filename: string }>(
        "SELECT filename FROM schema_migrations",
      );
      const appliedSet = new Set(applied.rows.map((row) => row.filename));

      let count = 0;
      for (const file of files) {
        if (appliedSet.has(file)) {
          console.log(`skip ${file} (already applied)`);
          continue;
        }

        const sql = await readFile(path.join(migrationsDir, file), "utf8");
        await client.query("BEGIN");
        try {
          await client.query(sql);
          await client.query("INSERT INTO schema_migrations (filename) VALUES ($1)", [
            file,
          ]);
          await client.query("COMMIT");
          console.log(`applied ${file}`);
          count += 1;
        } catch (error) {
          await client.query("ROLLBACK");
          throw new Error(`Migration ${file} failed: ${String(error)}`);
        }
      }
      console.log(`Done. ${count} migration(s) applied.`);
    } finally {
      client.release();
    }
  } finally {
    await pool.end();
  }
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
