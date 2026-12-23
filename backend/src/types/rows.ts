export type DatasetType = "state_indicators" | "projects";

export type RawRow = {
  rowNumber: number;
  cells: Record<string, string>;
};

export type ParsedFile = {
  rows: RawRow[];
  columns: string[];
  unrecognisedColumns: string[];
};

export type StateIndicatorRow = {
  state: string;
  state_code: string | null;
  latitude: number | null;
  longitude: number | null;
  reporting_year: number | null;
  population_millions: number | null;
  electricity_access_pct: number | null;
  grid_supply_reliability_pct: number | null;
  clean_cooking_access_pct: number | null;
  mini_grid_sites: number | null;
  solar_public_facility_projects: number | null;
  avg_tariff_ngn_kwh: number | null;
  data_status: string;
};

export type ProjectRow = {
  project_id: string;
  name: string;
  state: string;
  project_type: string;
  status: string;
  capacity_kw: number | null;
  beneficiaries_estimate: number | null;
  latitude: number | null;
  longitude: number | null;
  commissioning_year: number | null;
  data_status: string;
};

export type ValidationIssue = {
  row: number;
  column: string;
  value: string | number | null;
  message: string;
  severity: "error" | "warning";
};
