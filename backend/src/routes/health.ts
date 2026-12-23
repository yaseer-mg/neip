import { Router } from "express";
import { config } from "../config.js";
import { queryWithRetry } from "../db/pool.js";

export const healthRouter = Router();

healthRouter.get("/health", (_req, res) => {
  res.json({ status: "ok", time: new Date().toISOString() });
});

healthRouter.get("/health/db", async (_req, res) => {
  if (!config.databaseUrl) {
    res.status(500).json({
      error: { code: "CONFIG_ERROR", message: "DATABASE_URL is not configured" },
    });
    return;
  }

  try {
    const result = await queryWithRetry<{ postgis_version: string }>(
      "SELECT postgis_version()",
    );
    res.json({
      status: "ok",
      time: new Date().toISOString(),
      postgisVersion: result.rows[0]?.postgis_version ?? null,
    });
  } catch (error) {
    let message = "Unknown database error";
    if (error instanceof Error) {
      const details =
        "errors" in error && Array.isArray(error.errors)
          ? error.errors
              .map((e) => (e instanceof Error ? e.message : String(e)))
              .join("; ")
          : "";
      message = details || error.message || error.name;
    }
    res.status(503).json({
      error: { code: "DB_UNAVAILABLE", message },
    });
  }
});
