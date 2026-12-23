import { queryWithRetry } from "../db/pool.js";
import { ApiError } from "../middleware/errorHandler.js";
import type { Metric } from "../utils/metrics.js";
import { METRICS, metricByKey } from "../utils/metrics.js";

export function assertMetric(value: string): Metric {
  if (!metricByKey.has(value as Metric)) {
    throw new ApiError(
      400,
      "INVALID_METRIC",
      `Unknown metric "${value}". Allowed: ${METRICS.map((m) => m.key).join(", ")}`,
    );
  }
  return value as Metric;
}

export type IndicatorRow = {
  code: string;
  name: string;
  reporting_year: number;
  population_millions: number | null;
  electricity_access_pct: number | null;
  grid_supply_reliability_pct: number | null;
  clean_cooking_access_pct: number | null;
  mini_grid_sites: number | null;
  solar_public_facility_projects: number | null;
  avg_tariff_ngn_kwh: number | null;
  data_status: string;
};

const INDICATOR_SELECT = `
  SELECT s.code,
         s.name,
         i.reporting_year,
         i.population_millions::float8,
         i.electricity_access_pct::float8,
         i.grid_supply_reliability_pct::float8,
         i.clean_cooking_access_pct::float8,
         i.mini_grid_sites::int,
         i.solar_public_facility_projects::int,
         i.avg_tariff_ngn_kwh::float8,
         i.data_status
  FROM states s
  JOIN state_indicators i ON i.state_id = s.id
`;

export async function getLatestYear(): Promise<number> {
  const result = await queryWithRetry<{ year: number }>(
    "SELECT max(reporting_year)::int AS year FROM state_indicators",
  );
  return result.rows[0]?.year ?? 2025;
}

export async function getAvailableYears(): Promise<number[]> {
  const result = await queryWithRetry<{ year: number }>(
    "SELECT DISTINCT reporting_year::int AS year FROM state_indicators ORDER BY year DESC",
  );
  return result.rows.map((row) => row.year);
}

export async function getDataStatuses(): Promise<string[]> {
  const result = await queryWithRetry<{ data_status: string }>(
    `SELECT DISTINCT data_status FROM (
       SELECT data_status FROM state_indicators
       UNION SELECT data_status FROM projects
     ) t ORDER BY data_status`,
  );
  return result.rows.map((row) => row.data_status);
}

export async function getCounts(): Promise<{
  states: number;
  indicators: number;
  projects: number;
}> {
  const result = await queryWithRetry<{
    states: number;
    indicators: number;
    projects: number;
  }>(`
    SELECT (SELECT count(*)::int FROM states) AS states,
           (SELECT count(*)::int FROM state_indicators) AS indicators,
           (SELECT count(*)::int FROM projects) AS projects
  `);
  return result.rows[0];
}

export async function queryIndicators(
  year: number,
  options?: { q?: string; min?: number; max?: number },
): Promise<IndicatorRow[]> {
  const conditions = ["i.reporting_year = $1"];
  const values: unknown[] = [year];

  if (options?.q) {
    values.push(`%${options.q}%`);
    conditions.push(`s.name ILIKE $${values.length}`);
  }
  if (options?.min !== undefined) {
    values.push(options.min);
    conditions.push(`i.electricity_access_pct >= $${values.length}`);
  }
  if (options?.max !== undefined) {
    values.push(options.max);
    conditions.push(`i.electricity_access_pct <= $${values.length}`);
  }

  const result = await queryWithRetry<IndicatorRow>(
    `${INDICATOR_SELECT} WHERE ${conditions.join(" AND ")} ORDER BY s.name`,
    values,
  );
  return result.rows;
}

export async function queryIndicatorByCode(
  code: string,
  year: number,
): Promise<IndicatorRow | null> {
  const result = await queryWithRetry<IndicatorRow>(
    `${INDICATOR_SELECT} WHERE i.reporting_year = $1 AND s.code = $2`,
    [year, code],
  );
  return result.rows[0] ?? null;
}
