import type { DatasetType, ParsedFile, RawRow, ValidationIssue } from "../../types/rows.js";

export type ValidationReport = {
  rowsTotal: number;
  rowsAccepted: number;
  rowsRejected: number;
  errors: ValidationIssue[];
  warnings: ValidationIssue[];
};

const PROJECT_TYPES = new Set(["Public facility solar", "Clean cooking pilot", "Grid extension", "Solar mini-grid"]);
const PROJECT_STATUSES = new Set(["Operational", "Under construction", "Planned", "Needs verification"]);

function issue(row: RawRow, column: string, value: string | number | null, message: string, severity: "error" | "warning"): ValidationIssue {
  return { row: row.rowNumber, column, value, message, severity };
}
function required(row: RawRow, column: string, errors: ValidationIssue[]): void {
  if (!row.cells[column]?.trim()) errors.push(issue(row, column, row.cells[column] ?? null, "Required field is missing", "error"));
}
function numberValue(row: RawRow, column: string, errors: ValidationIssue[]): number | null {
  const raw = row.cells[column]?.trim() ?? "";
  if (!raw) return null;
  const value = Number(raw);
  if (!Number.isFinite(value)) errors.push(issue(row, column, raw, "Must be a number", "error"));
  return Number.isFinite(value) ? value : null;
}
function bounded(row: RawRow, column: string, min: number, max: number, errors: ValidationIssue[]): number | null {
  const value = numberValue(row, column, errors);
  if (value !== null && (value < min || value > max)) errors.push(issue(row, column, value, `Must be between ${min} and ${max}`, "error"));
  return value;
}
function nonNegative(row: RawRow, column: string, errors: ValidationIssue[]): number | null {
  const value = numberValue(row, column, errors);
  if (value !== null && value < 0) errors.push(issue(row, column, value, "Must be at least 0", "error"));
  return value;
}
function integerNonNegative(row: RawRow, column: string, errors: ValidationIssue[]): number | null {
  const value = nonNegative(row, column, errors);
  if (value !== null && !Number.isInteger(value)) errors.push(issue(row, column, value, "Must be an integer", "error"));
  return value;
}

export function validateRows(file: ParsedFile, datasetType: DatasetType, stateNames: Set<string>): ValidationReport {
  const errors: ValidationIssue[] = [];
  const warnings: ValidationIssue[] = file.unrecognisedColumns.map((column) => ({ row: 1, column, value: column, message: "Unrecognized column will be ignored", severity: "warning" }));
  const seen = new Set<string>();
  for (const row of file.rows) {
    const rowErrors: ValidationIssue[] = [];
    const c = row.cells;
    ["state", "data_status"].forEach((column) => required(row, column, rowErrors));
    if (datasetType === "state_indicators") required(row, "reporting_year", rowErrors);
    if (datasetType === "projects") ["project_id", "name", "project_type", "status", "latitude", "longitude"].forEach((column) => required(row, column, rowErrors));
    const state = (c.state ?? "").trim().toLowerCase();
    if (state && !stateNames.has(state)) rowErrors.push(issue(row, "state", c.state, "State does not exist in the reference geography", "error"));
    if (datasetType === "state_indicators") {
      const year = integerNonNegative(row, "reporting_year", rowErrors);
      if (year !== null && (year < 2000 || year > 2100)) rowErrors.push(issue(row, "reporting_year", year, "Year must be between 2000 and 2100", "error"));
      ["electricity_access_pct", "grid_supply_reliability_pct", "clean_cooking_access_pct"].forEach((column) => bounded(row, column, 0, 100, rowErrors));
      ["mini_grid_sites", "solar_public_facility_projects"].forEach((column) => integerNonNegative(row, column, rowErrors));
      ["population_millions", "avg_tariff_ngn_kwh"].forEach((column) => nonNegative(row, column, rowErrors));
      bounded(row, "latitude", -90, 90, rowErrors); bounded(row, "longitude", -180, 180, rowErrors);
      if (state && year !== null) { const key = `${state}:${year}`; if (seen.has(key)) rowErrors.push(issue(row, "state", c.state, "Duplicate state and reporting year in file", "error")); seen.add(key); }
    } else {
      const latitude = bounded(row, "latitude", -90, 90, rowErrors); const longitude = bounded(row, "longitude", -180, 180, rowErrors);
      integerNonNegative(row, "beneficiaries_estimate", rowErrors); nonNegative(row, "capacity_kw", rowErrors);
      const projectId = (c.project_id ?? "").trim(); if (projectId && seen.has(projectId)) rowErrors.push(issue(row, "project_id", projectId, "Duplicate project_id in file", "error")); if (projectId) seen.add(projectId);
      if (latitude !== null && longitude !== null && (latitude < 4 || latitude > 14 || longitude < 2.5 || longitude > 15)) warnings.push(issue(row, "latitude/longitude", `${latitude}, ${longitude}`, "Coordinates are outside Nigeria's rough bounding box", "warning"));
      if (c.project_type && !PROJECT_TYPES.has(c.project_type)) warnings.push(issue(row, "project_type", c.project_type, "Unknown project type", "warning"));
      if (c.status && !PROJECT_STATUSES.has(c.status)) warnings.push(issue(row, "status", c.status, "Unknown project status", "warning"));
    }
    if (rowErrors.length) errors.push(...rowErrors);
  }
  const rejectedRows = new Set(errors.map((entry) => entry.row));
  return { rowsTotal: file.rows.length, rowsAccepted: file.rows.length - rejectedRows.size, rowsRejected: rejectedRows.size, errors, warnings };
}
