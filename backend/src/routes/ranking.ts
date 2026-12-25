import { Router } from "express";
import { getLatestYear, assertMetric } from "../services/queries.js";
import { queryWithRetry } from "../db/pool.js";

export const rankingRouter = Router();

rankingRouter.get("/ranking", async (req, res) => {
  try {
    const metric = assertMetric(String(req.query.metric ?? "electricity_access_pct"));
    const year = req.query.year === undefined ? await getLatestYear() : Number(req.query.year);
    const order = req.query.order === "asc" ? "ASC" : req.query.order === "desc" || req.query.order === undefined ? "DESC" : null;
    const limit = req.query.limit === undefined ? 37 : Number(req.query.limit);
    if (!Number.isInteger(year) || !order || !Number.isInteger(limit) || limit < 1 || limit > 100) {
      res.status(400).json({ error: { code: "VALIDATION_ERROR", message: "Invalid year, order, or limit" } });
      return;
    }
    const result = await queryWithRetry(
      `SELECT s.code, s.name AS state, i.${metric}::float8 AS value, i.data_status AS "dataStatus"
       FROM states s JOIN state_indicators i ON i.state_id = s.id
       WHERE i.reporting_year = $1 AND i.${metric} IS NOT NULL
       ORDER BY i.${metric} ${order}, s.name LIMIT $2`, [year, limit]);
    res.json({ metric, year, order: order.toLowerCase(), items: result.rows });
  } catch (error) {
    if (error instanceof Error && error.name === "ApiError") throw error;
    res.status(500).json({ error: { code: "INTERNAL_ERROR", message: "Failed to fetch ranking" } });
  }
});
