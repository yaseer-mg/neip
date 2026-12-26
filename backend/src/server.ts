import { app } from "./app.js";
import { config } from "./config.js";
import bcrypt from "bcryptjs";
import { pool } from "./db/pool.js";

if (config.nodeEnv === "production" && !config.databaseUrl && !config.databaseUrlDirect) {
  console.error("DATABASE_URL or DATABASE_URL_DIRECT must be configured in production");
  process.exit(1);
}

async function start(): Promise<void> {
  if (config.seedAdminOnStart) {
    if (!config.adminEmail || !config.adminPassword) {
      throw new Error("ADMIN_EMAIL and ADMIN_PASSWORD are required when SEED_ADMIN_ON_START=true");
    }
    const passwordHash = await bcrypt.hash(config.adminPassword, 12);
    await pool.query(
      `INSERT INTO admins (email, password_hash) VALUES ($1, $2)
       ON CONFLICT (email) DO UPDATE SET password_hash = EXCLUDED.password_hash`,
      [config.adminEmail.toLowerCase(), passwordHash],
    );
    console.log(`Seeded admin ${config.adminEmail.toLowerCase()}`);
  }

  app.listen(config.port, () => {
    console.log(`API listening on http://localhost:${config.port}`);
  });
}

start().catch((error: unknown) => {
  console.error("API startup failed:", error);
  process.exit(1);
});
