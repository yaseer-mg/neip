import { Router } from "express";
import { queryWithRetry } from "../db/pool.js";

export const geoRouter = Router();

geoRouter.get("/states", async (_req, res) => {
  try {
    const result = await queryWithRetry(`
      SELECT json_build_object(
        'type', 'FeatureCollection',
        'features', json_agg(
          json_build_object(
            'type', 'Feature',
            'geometry', ST_AsGeoJSON(geom)::json,
            'properties', json_build_object(
              'code', s.code,
              'name', s.name,
              'data_status', i.data_status,
              'electricity_access_pct', i.electricity_access_pct,
              'grid_supply_reliability_pct', i.grid_supply_reliability_pct,
              'clean_cooking_access_pct', i.clean_cooking_access_pct,
              'mini_grid_sites', i.mini_grid_sites,
              'solar_public_facility_projects', i.solar_public_facility_projects,
              'avg_tariff_ngn_kwh', i.avg_tariff_ngn_kwh
            )
          )
        )
      FROM states s
      LEFT JOIN state_indicators i ON i.state_id = s.id
      GROUP BY s.code, s.name, i.data_status,
               i.electricity_access_pct, i.grid_supply_reliability_pct,
               i.clean_cooking_access_pct, i.mini_grid_sites,
               i.solar_public_facility_projects, i.avg_tariff_ngn_kwh
    `);
    res.json(result.rows[0]?.json_build_object || { type: "FeatureCollection", features: [] });
  } catch (error) {
    console.error("GET /api/geo/states error:", error);
    res.status(500).json({ error: { code: "INTERNAL_ERROR", message: "Failed to fetch geo data" } });
  }
});

geoRouter.get("/projects", async (_req, res) => {
  try {
    const result = await queryWithRetry(`
      SELECT json_build_object(
        'type', 'FeatureCollection',
        'features', json_agg(
          json_build_object(
            'type', 'Feature',
            'geometry', ST_AsGeoJSON(geom)::json,
            'properties', json_build_object(
              'project_id', p.project_id,
              'name', p.name,
              'state_id', p.state_id,
              'project_type', p.project_type,
              'status', p.status,
              'capacity_kw', p.capacity_kw,
              'beneficiaries_estimate', p.beneficiaries_estimate,
              'data_status', p.data_status
            )
          )
        )
      FROM projects p
    `);
    res.json(result.rows[0]?.json_build_object || { type: "FeatureCollection", features: [] });
  } catch (error) {
    console.error("GET /api/geo/projects error:", error);
    res.status(500).json({ error: { code: "INTERNAL_ERROR", message: "Failed to fetch geo projects" } });
  }
});
