import { Router } from "express";
import { queryWithRetry } from "../db/pool.js";
import { getLatestYear } from "../services/queries.js";

export const summaryRouter = Router();

summaryRouter.get("/summary", async (req, res) => {
  try {
    const year = req.query.year === undefined ? await getLatestYear() : Number(req.query.year);
    if (!Number.isInteger(year)) {
      res.status(400).json({ error: { code: "VALIDATION_ERROR", message: "year must be an integer" } });
      return;
    }
    // Simple average of electricity_access_pct across all states
    const simpleResult = await queryWithRetry(`
      SELECT avg(i.electricity_access_pct::float8) AS simple_average
      FROM state_indicators i
      JOIN states s ON s.id = i.state_id
      WHERE i.reporting_year = $1
    `, [year]);
    const simpleAverage = Number(simpleResult.rows[0]?.simple_average) || 0;

    // Population-weighted average
    const popResult = await queryWithRetry(`
      SELECT sum(i.electricity_access_pct::float8 * i.population_millions::float8) / nullif(sum(i.population_millions::float8), 0) AS pop_weighted
      FROM state_indicators i
      JOIN states s ON s.id = i.state_id
      WHERE i.reporting_year = $1
    `, [year]);
    const populationWeightedAverage = Number(popResult.rows[0]?.pop_weighted) || 0;

    // Highest and lowest access states
    const extremesResult = await queryWithRetry(`
      SELECT s.code, s.name, i.electricity_access_pct
      FROM state_indicators i
      JOIN states s ON s.id = i.state_id
      WHERE i.reporting_year = $1
      ORDER BY i.electricity_access_pct DESC
      LIMIT 1
    `, [year]);
    const highest = extremesResult.rows[0] ? {
      state: extremesResult.rows[0].name,
      code: extremesResult.rows[0].code,
      value: Number(extremesResult.rows[0].electricity_access_pct),
    } : { state: "", code: "", value: 0 };

    const lowestResult = await queryWithRetry(`
      SELECT s.code, s.name, i.electricity_access_pct
      FROM state_indicators i
      JOIN states s ON s.id = i.state_id
      WHERE i.reporting_year = $1
      ORDER BY i.electricity_access_pct ASC
      LIMIT 1
    `, [year]);
    const lowest = lowestResult.rows[0] ? {
      state: lowestResult.rows[0].name,
      code: lowestResult.rows[0].code,
      value: Number(lowestResult.rows[0].electricity_access_pct),
    } : { state: "", code: "", value: 0 };

    // States below 50%
    const below50Result = await queryWithRetry(`
      SELECT count(*)::int AS count
      FROM state_indicators i
      JOIN states s ON s.id = i.state_id
      WHERE i.reporting_year = $1
        AND i.electricity_access_pct < 50
    `, [year]);
    const statesBelow50 = below50Result.rows[0]?.count ?? 0;

    // Total mini-grid sites
    const miniGridResult = await queryWithRetry(`
      SELECT sum(i.mini_grid_sites::int) AS total
      FROM state_indicators i WHERE i.reporting_year = $1
    `, [year]);
    const totalMiniGridSites = Number(miniGridResult.rows[0]?.total) ?? 0;

    // Total projects
    const totalProjectsResult = await queryWithRetry(`
      SELECT count(*)::int AS count FROM projects
    `);
    const totalProjects = Number(totalProjectsResult.rows[0]?.count) ?? 0;

    // Data status array (distinct values)
    const dataStatusResult = await queryWithRetry<{ data_status: string }>(`
      SELECT DISTINCT data_status FROM state_indicators WHERE reporting_year = $1 ORDER BY data_status
    `, [year]);
    const dataStatus = dataStatusResult.rows.map((row) => row.data_status);

    const summary = {
      year,
      stateCount: Number((await queryWithRetry(`SELECT count(*)::int AS count FROM state_indicators WHERE reporting_year = $1`, [year])).rows[0]?.count ?? 0),
      electricityAccess: {
        simpleAverage: simpleAverage.toFixed(1),
        populationWeightedAverage: populationWeightedAverage.toFixed(1),
        highest,
        lowest,
        statesBelow50,
      },
      totalMiniGridSites,
      totalProjects,
      dataStatus,
    };

    res.json(summary);
  } catch (error) {
    console.error("GET /api/summary error:", error);
    res.status(500).json({ error: { code: "INTERNAL_ERROR", message: "Failed to fetch summary" } });
  }
});
