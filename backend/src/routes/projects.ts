import { Router } from "express";
import { queryWithRetry } from "../db/pool.js";

export const projectsRouter = Router();

projectsRouter.get("/projects", async (req, res) => {
  try {
    const page = Number(req.query.page ?? 1);
    const pageSize = Number(req.query.pageSize ?? 25);
    if (!Number.isInteger(page) || page < 1 || !Number.isInteger(pageSize) || pageSize < 1 || pageSize > 100) {
      res.status(400).json({ error: { code: "VALIDATION_ERROR", message: "page must be positive and pageSize must be 1-100" } });
      return;
    }
    const values: unknown[] = [];
    const conditions: string[] = [];
    for (const [key, column] of [["type", "p.project_type"], ["status", "p.status"]] as const) {
      const value = req.query[key];
      if (typeof value === "string" && value) { values.push(value); conditions.push(`${column} = $${values.length}`); }
    }
    if (typeof req.query.state === "string" && req.query.state) {
      values.push(req.query.state); conditions.push(`s.code = $${values.length}`);
    }
    const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
    const count = await queryWithRetry<{ count: number }>(`SELECT count(*)::int AS count FROM projects p JOIN states s ON s.id=p.state_id ${where}`, values);
    const offset = (page - 1) * pageSize;
    const rows = await queryWithRetry(`SELECT p.project_id AS "projectId", p.name, s.code AS "stateCode", s.name AS state,
      p.project_type AS "projectType", p.status, p.capacity_kw::float8 AS "capacityKw",
      p.beneficiaries_estimate AS "beneficiariesEstimate", p.commissioning_year AS "commissioningYear", p.data_status AS "dataStatus"
      FROM projects p JOIN states s ON s.id=p.state_id ${where} ORDER BY p.name LIMIT $${values.length + 1} OFFSET $${values.length + 2}`,
      [...values, pageSize, offset]);
    res.json({ items: rows.rows, total: count.rows[0]?.count ?? 0, page, pageSize });
  } catch { res.status(500).json({ error: { code: "INTERNAL_ERROR", message: "Failed to fetch projects" } }); }
});
