import { Router } from "express";
import { queryWithRetry } from "../db/pool.js";
import { assertMetric } from "../services/queries.js";
import type { Request, Response } from "express";

export const statesRouter = Router();

statesRouter.get("/", async (req: Request, res: Response) => {
  try {
    const year = req.query.year ? Number(req.query.year) : undefined;
    const q = req.query.q as string | undefined;
    const min = req.query.min ? Number(req.query.min) : undefined;
    const max = req.query.max ? Number(req.query.max) : undefined;

    const result = await queryWithRetry(`
      SELECT s.code,
             s.name,
             i.reporting_year,
             i.population_millions::float8 AS population_millions,
             i.electricity_access_pct::float8 AS electricity_access_pct,
             i.grid_supply_reliability_pct::float8 AS grid_supply_reliability_pct,
             i.clean_cooking_access_pct::float8 AS clean_cooking_access_pct,
             i.mini_grid_sites::int AS mini_grid_sites,
             i.solar_public_facility_projects::int AS solar_public_facility_projects,
             i.avg_tariff_ngn_kwh::float8 AS avg_tariff_ngn_kwh,
             i.data_status
      FROM states s
      JOIN state_indicators i ON i.state_id = s.id
      WHERE s.reporting_year = COALESCE($1, s.reporting_year)
    `, [year]);

    let items = result.rows;

    if (q) {
      items = items.filter((item) =>
        item.name.toLowerCase().includes(q.toLowerCase()),
      );
    }
    if (min !== undefined) {
      items = items.filter((item) => item.electricity_access_pct >= min);
    }
    if (max !== undefined) {
      items = items.filter((item) => item.electricity_access_pct <= max);
    }

    res.json(items);
  } catch (error) {
    console.error("GET /api/states error:", error);
    res.status(500).json({ error: { code: "INTERNAL_ERROR", message: "Failed to fetch states" } });
  }
});

statesRouter.get("/:code", async (req: Request, res: Response) => {
  try {
    const code = req.params.code;
    const year = req.query.year ? Number(req.query.year) : undefined;

    const result = await queryWithRetry(`
      SELECT s.code,
             s.name,
             i.reporting_year,
             i.population_millions::float8 AS population_millions,
             i.electricity_access_pct::float8 AS electricity_access_pct,
             i.grid_supply_reliability_pct::float8 AS grid_supply_reliability_pct,
             i.clean_cooking_access_pct::float8 AS clean_cooking_access_pct,
             i.mini_grid_sites::int AS mini_grid_sites,
             i.solar_public_facility_projects::int AS solar_public_facility_projects,
             i.avg_tariff_ngn_kwh::float8 AS avg_tariff_ngn_kwh,
             i.data_status,
             (SELECT count(*)::int FROM projects p WHERE p.state_id = s.id) AS project_count
      FROM states s
      JOIN state_indicators i ON i.state_id = s.id
      WHERE s.code = $1 AND i.reporting_year = COALESCE($2, i.reporting_year)
    `, [code, year]);

    if (result.rows.length === 0) {
      res.status(404).json({ error: { code: "NOT_FOUND", message: `State ${code} not found` } });
      return;
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error("GET /api/states/:code error:", error);
    res.status(500).json({ error: { code: "INTERNAL_ERROR", message: "Failed to fetch state" } });
  }
});
