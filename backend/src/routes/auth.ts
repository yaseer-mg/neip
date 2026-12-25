import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { queryWithRetry } from "../db/pool.js";
import { config } from "../config.js";
import { requireAuth } from "../middleware/auth.js";

export const authRouter = Router();
const loginSchema = z.object({ email: z.string().email(), password: z.string().min(1) });

authRouter.post("/login", async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: { code: "VALIDATION_ERROR", message: "A valid email and password are required" } });
    return;
  }
  if (!config.jwtSecret) {
    res.status(500).json({ error: { code: "CONFIG_ERROR", message: "JWT_SECRET is not configured" } });
    return;
  }
  try {
    const result = await queryWithRetry<{ id: number; email: string; password_hash: string }>("SELECT id, email, password_hash FROM admins WHERE email = $1", [parsed.data.email.toLowerCase()]);
    const admin = result.rows[0];
    if (!admin || !(await bcrypt.compare(parsed.data.password, admin.password_hash))) {
      res.status(401).json({ error: { code: "INVALID_CREDENTIALS", message: "Invalid email or password" } });
      return;
    }
    const token = jwt.sign({ email: admin.email }, config.jwtSecret, { subject: String(admin.id), expiresIn: config.jwtExpiresIn as jwt.SignOptions["expiresIn"] });
    res.json({ token, expiresIn: config.jwtExpiresIn });
  } catch {
    res.status(500).json({ error: { code: "INTERNAL_ERROR", message: "Login failed" } });
  }
});

authRouter.get("/me", requireAuth, (req, res) => {
  res.json(req.user);
});
