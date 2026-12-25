import bcrypt from "bcryptjs";
import { config } from "../config.js";
import { pool } from "./pool.js";

async function main(): Promise<void> {
  if (!config.adminEmail || !config.adminPassword) throw new Error("ADMIN_EMAIL and ADMIN_PASSWORD are required");
  const email = config.adminEmail.toLowerCase();
  const passwordHash = await bcrypt.hash(config.adminPassword, 12);
  await pool.query(`INSERT INTO admins (email, password_hash) VALUES ($1, $2)
    ON CONFLICT (email) DO UPDATE SET password_hash = EXCLUDED.password_hash`, [email, passwordHash]);
  console.log(`Seeded admin ${email}`);
  await pool.end();
}

main().catch((error: unknown) => { console.error(error); process.exit(1); });
