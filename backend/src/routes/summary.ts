import { Router } from "express";
import { queryWithRetry } from "../db/pool.js";

export const summaryRouter = Router();

summaryRouter.get("/summary", async (_req, res) => {
  try {
    // Simple average of electricity_access_pct across all states
    const simpleResult = await queryWithRetry(`
      SELECT avg(i.electricity_access_pct::float8) AS simple_average
      FROM state_indicators i
      JOIN states s ON s.id = i.state_id
    `);
    const simpleAverage = Number(simpleResult.rows[0]?.simple_average) || 0;

    // Population-weighted average
    const popResult = await queryWithRetry(`
      SELECT sum(i.electricity_access_pct::float8 * i.population_millions::float8) / nullif(sum(i.population_millions::float8), 0) AS pop_weighted
      FROM state_indicators i
      JOIN states s ON s.id = i.state_id
    `);
    const populationWeightedAverage = Number(popResult.rows[0]?.pop_weighted) || 0;

    // Highest and lowest access states
    const extremesResult = await queryWithRetry(`
      SELECT s.code, s.name, i.electricity_access_pct
      FROM state_indicators i
      JOIN states s ON s.id = i.state_id
      ORDER BY i.electricity_access_pct DESC
      LIMIT 1
    `);
    const highest = extremesResult.rows[0] ? {
      state: extremesResult.rows[0].name,
      code: extremesResult.rows[0].code,
      value: Number(extremesResult.rows[0].electricity_access_pct),
    } : { state: "", code: "", value: 0 };

    const lowestResult = await queryWithRetry(`
      SELECT s.code, s.name, i.electricity_access_pct
      FROM state_indicators i
      JOIN states s ON s.id = i.state_id
      ORDER BY i.electricity_access_pct ASC
      LIMIT 1
    `);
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
      WHERE i.electricity_access_pct < 50
    `);
    const statesBelow50 = below50Result.rows[0]?.count ?? 0;

    // Total mini-grid sites
    const miniGridResult = await queryWithRetry(`
      SELECT sum(i.mini_grid_sites::int) AS total
      FROM state_indicators i
    `);
    const totalMiniGridSites = Number(miniGridResult.rows[0]?.total) ?? 0;

    // Total projects
    const totalProjectsResult = await queryWithRetry(`
      SELECT count(*)::int AS count FROM projects
    `);
    const totalProjects = Number(totalProjectsResult.rows[0]?.count) ?? 0;

    // Simple data status distribution (from state_indicators)
    const dataStatusesResult = await queryWithRetry(`
      SELECT data_status, count(*)::int AS count
      FROM state_indicators
      GROUP BY data_status
    `);
    const dataStatus = dataStatusesResult.rows.map((r: any) => ({ [r.data_status]: r.count })).reduce((acc, cur) => ({ ...acc, ...cur }), {});

    const summary = {
      year: 2025, // only year 2025 exists
      stateCount: 37,
      electricityAccess: {
        simpleAverage: simpleAverage.toFixed(1),
        populationWeightedAverage: populationWeightedAverage.toFixed(1),
        highest,
        lowest,
        statesBelow50: statesBelow50,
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
