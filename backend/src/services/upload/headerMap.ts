import type { DatasetType } from "../../types/rows.js";

export const INDICATOR_COLUMNS = [
  "state",
  "state_code",
  "latitude",
  "longitude",
  "population_millions",
  "electricity_access_pct",
  "grid_supply_reliability_pct",
  "clean_cooking_access_pct",
  "mini_grid_sites",
  "solar_public_facility_projects",
  "avg_tariff_ngn_kwh",
  "reporting_year",
  "data_status",
] as const;

export const PROJECT_COLUMNS = [
  "project_id",
  "name",
  "state",
  "project_type",
  "status",
  "capacity_kw",
  "beneficiaries_estimate",
  "latitude",
  "longitude",
  "commissioning_year",
  "data_status",
] as const;

export const REQUIRED_COLUMNS: Record<DatasetType, readonly string[]> = {
  state_indicators: [
    "state",
    "reporting_year",
    "data_status",
    "electricity_access_pct",
    "grid_supply_reliability_pct",
    "clean_cooking_access_pct",
    "mini_grid_sites",
    "solar_public_facility_projects",
    "population_millions",
    "avg_tariff_ngn_kwh",
    "latitude",
    "longitude",
  ],
  projects: [
    "project_id",
    "name",
    "state",
    "project_type",
    "status",
    "latitude",
    "longitude",
    "data_status",
  ],
};

const ALIASES: Record<string, string> = {
  state: "state",
  state_code: "state_code",
  latitude: "latitude",
  longitude: "longitude",
  population_millions_synthetic: "population_millions",
  population_millions: "population_millions",
  electricity_access_pct_synthetic: "electricity_access_pct",
  electricity_access_pct: "electricity_access_pct",
  grid_supply_reliability_pct_synthetic: "grid_supply_reliability_pct",
  grid_supply_reliability_pct: "grid_supply_reliability_pct",
  clean_cooking_access_pct_synthetic: "clean_cooking_access_pct",
  clean_cooking_access_pct: "clean_cooking_access_pct",
  mini_grid_sites_synthetic: "mini_grid_sites",
  mini_grid_sites: "mini_grid_sites",
  solar_public_facility_projects_synthetic: "solar_public_facility_projects",
  solar_public_facility_projects: "solar_public_facility_projects",
  illustrative_average_tariff_ngn_kwh: "avg_tariff_ngn_kwh",
  avg_tariff_ngn_kwh: "avg_tariff_ngn_kwh",
  reporting_year: "reporting_year",
  data_status: "data_status",
  project_id: "project_id",
  project_name: "name",
  name: "name",
  project_type: "project_type",
  status: "status",
  capacity_kw: "capacity_kw",
  beneficiaries_estimate: "beneficiaries_estimate",
  commissioning_year: "commissioning_year",
};

export function normalizeHeader(header: string): string {
  return header.trim().toLowerCase().replace(/[\s-]+/g, "_");
}

export function mapHeader(header: string): string | null {
  return ALIASES[normalizeHeader(header)] ?? null;
}

export function mapHeaders(
  headers: string[],
  datasetType: DatasetType,
): {
  mapping: Record<string, string>;
  unrecognised: string[];
  missingRequired: string[];
} {
  const allowed = new Set<string>(
    datasetType === "state_indicators" ? INDICATOR_COLUMNS : PROJECT_COLUMNS,
  );
  const mapping: Record<string, string> = {};
  const unrecognised: string[] = [];
  const seen = new Set<string>();

  for (const header of headers) {
    const canonical = mapHeader(header);
    if (!canonical || !allowed.has(canonical)) {
      unrecognised.push(header);
      continue;
    }
    if (seen.has(canonical)) continue;
    seen.add(canonical);
    mapping[header] = canonical;
  }

  const missingRequired = REQUIRED_COLUMNS[datasetType].filter(
    (column) => !seen.has(column),
  );

  return { mapping, unrecognised, missingRequired };
}
