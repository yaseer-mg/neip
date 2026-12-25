import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";
import assert from "node:assert/strict";
import { parseUploadFile } from "../src/services/upload/parseFile.js";

const repoRoot = join(fileURLToPath(new URL("../..", import.meta.url)));
const dataset = join(repoRoot, "data", "NEIP_developer_test_dataset.xlsx");

test("provided workbook parses the expected Phase 2 row counts", () => {
  const buffer = readFileSync(dataset);
  const indicators = parseUploadFile(buffer, "dataset.xlsx", "state_indicators");
  assert.equal(indicators.rows.length, 37);
  assert.equal(indicators.rows[0]?.cells.state, "Abia");
  assert.deepEqual(indicators.unrecognisedColumns, []);
});

test("clean and synthetic headers normalize to the same columns", () => {
  const csv = [
    "state,state_code,latitude,longitude,population_millions,electricity_access_pct,grid_supply_reliability_pct,clean_cooking_access_pct,mini_grid_sites,solar_public_facility_projects,avg_tariff_ngn_kwh,reporting_year,data_status",
    "Test,NG-99,9,8,1,50,50,50,1,1,10,2025,demo",
  ].join("\n");
  const parsed = parseUploadFile(Buffer.from(csv), "indicators.csv", "state_indicators");
  assert.equal(parsed.rows.length, 1);
  assert.equal(parsed.rows[0]?.cells.electricity_access_pct, "50");
});
