import test from "node:test";
import assert from "node:assert/strict";
import { validateRows } from "../src/services/upload/validators.js";
import type { ParsedFile } from "../src/types/rows.js";

const states = new Set(["lagos", "kano"]);
function file(cells: Record<string, string>[]): ParsedFile { return { rows: cells.map((value, index) => ({ rowNumber: index + 2, cells: value })), columns: [], unrecognisedColumns: [] }; }

test("rejects invalid indicator values and duplicate keys", () => {
  const result = validateRows(file([
    { state: "Lagos", reporting_year: "2025", data_status: "demo", electricity_access_pct: "140", latitude: "200", longitude: "3" },
    { state: "Lagos", reporting_year: "2025", data_status: "demo", electricity_access_pct: "50", latitude: "6", longitude: "3" },
  ]), "state_indicators", states);
  assert.equal(result.rowsAccepted, 0);
  assert.ok(result.errors.some((entry) => entry.column === "electricity_access_pct"));
  assert.ok(result.errors.some((entry) => entry.message.includes("Duplicate")));
});

test("accepts valid project and reports warnings", () => {
  const result = validateRows(file([{ project_id: "P1", name: "Project", state: "Kano", project_type: "Other", status: "Unknown", latitude: "15", longitude: "20", data_status: "demo" }]), "projects", states);
  assert.equal(result.rowsAccepted, 1);
  assert.equal(result.errors.length, 0);
  assert.equal(result.warnings.length, 3);
});
