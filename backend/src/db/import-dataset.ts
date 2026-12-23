import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as XLSX from "xlsx";
import { config } from "../config.js";
import { parseUploadFile } from "../services/upload/parseFile.js";
import type { ParsedFile } from "../types/rows.js";

const dir = path.dirname(fileURLToPath(import.meta.url));
const datasetPath = path.resolve(dir, "../../../data/NEIP_developer_test_dataset.xlsx");

function toNumber(value: string): number | null {
  if (value === "") return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function toInteger(value: string): number | null {
  const parsed = toNumber(value);
  return parsed !== null && Number.isInteger(parsed) ? parsed : null;
}

function sheetToParsed(
  workbook: XLSX.WorkBook,
  sheetName: string,
  datasetType: "state_indicators" | "projects",
): ParsedFile {
  const sheet = workbook.Sheets[sheetName];
  if (!sheet) throw new Error(`Sheet ${sheetName} not found`);
  const csv = XLSX.utils.sheet_to_csv(sheet);
  return parseUploadFile(Buffer.from(csv, "utf8"), `${sheetName}.csv`, datasetType);
}

async function main(): Promise<void> {
  const connectionString = config.databaseUrlDirect ?? config.databaseUrl;
  if (!connectionString) {
    throw new Error("DATABASE_URL_DIRECT (or DATABASE_URL) is required");
  }

  const { Pool } = await import("pg");
  const pool = new Pool({
    connectionString,
    ssl: { rejectUnauthorized: false },
    max: 1,
    connectionTimeoutMillis: 8000,
  });

  const workbook = XLSX.read(readFileSync(datasetPath), { type: "buffer" });
  const indicators = sheetToParsed(workbook, "State_Indicators", "state_indicators");
  const projects = sheetToParsed(workbook, "Demo_Project_Records", "projects");

  let client: import("pg").PoolClient | null = null;
  for (let attempt = 0; attempt < 10 && !client; attempt += 1) {
    try {
      client = await pool.connect();
    } catch (error) {
      if (attempt === 9) throw error;
      await new Promise((resolve) => setTimeout(resolve, 1500));
    }
  }
  if (!client) throw new Error("Could not connect to database");

  try {
    await client.query("BEGIN");

    const stateIds = new Map<string, number>();
    for (const row of indicators.rows) {
      const c = row.cells;
      const lon = toNumber(c.longitude);
      const lat = toNumber(c.latitude);
      if (lon === null || lat === null) {
        throw new Error(`Row ${row.rowNumber}: invalid coordinates`);
      }
      const result = await client.query<{ id: number }>(
        `INSERT INTO states (code, name, geom)
         VALUES ($1, $2, ST_SetSRID(ST_MakePoint($3::float8, $4::float8), 4326))
         ON CONFLICT (code) DO UPDATE
           SET name = EXCLUDED.name, geom = EXCLUDED.geom
         RETURNING id`,
        [c.state_code, c.state, lon, lat],
      );
      stateIds.set(c.state.trim().toLowerCase(), result.rows[0].id);
    }

    for (const row of indicators.rows) {
      const c = row.cells;
      const stateId = stateIds.get(c.state.trim().toLowerCase());
      if (stateId === undefined) throw new Error(`Row ${row.rowNumber}: unknown state`);
      await client.query(
        `INSERT INTO state_indicators (
           state_id, reporting_year, population_millions, electricity_access_pct,
           grid_supply_reliability_pct, clean_cooking_access_pct, mini_grid_sites,
           solar_public_facility_projects, avg_tariff_ngn_kwh, data_status
         ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
         ON CONFLICT (state_id, reporting_year) DO UPDATE
           SET population_millions = EXCLUDED.population_millions,
               electricity_access_pct = EXCLUDED.electricity_access_pct,
               grid_supply_reliability_pct = EXCLUDED.grid_supply_reliability_pct,
               clean_cooking_access_pct = EXCLUDED.clean_cooking_access_pct,
               mini_grid_sites = EXCLUDED.mini_grid_sites,
               solar_public_facility_projects = EXCLUDED.solar_public_facility_projects,
               avg_tariff_ngn_kwh = EXCLUDED.avg_tariff_ngn_kwh,
               data_status = EXCLUDED.data_status,
               updated_at = now()`,
        [
          stateId,
          toInteger(c.reporting_year),
          toNumber(c.population_millions),
          toNumber(c.electricity_access_pct),
          toNumber(c.grid_supply_reliability_pct),
          toNumber(c.clean_cooking_access_pct),
          toInteger(c.mini_grid_sites),
          toInteger(c.solar_public_facility_projects),
          toNumber(c.avg_tariff_ngn_kwh),
          c.data_status,
        ],
      );
    }

    for (const row of projects.rows) {
      const c = row.cells;
      const stateId = stateIds.get(c.state.trim().toLowerCase());
      if (stateId === undefined) {
        throw new Error(`Project row ${row.rowNumber}: unknown state ${c.state}`);
      }
      const lon = toNumber(c.longitude);
      const lat = toNumber(c.latitude);
      if (lon === null || lat === null) {
        throw new Error(`Project row ${row.rowNumber}: invalid coordinates`);
      }
      await client.query(
        `INSERT INTO projects (
           project_id, name, state_id, project_type, status, capacity_kw,
           beneficiaries_estimate, geom, commissioning_year, data_status
         ) VALUES ($1,$2,$3,$4,$5,$6,$7,ST_SetSRID(ST_MakePoint($8::float8, $9::float8), 4326),$10,$11)
         ON CONFLICT (project_id) DO UPDATE
           SET name = EXCLUDED.name,
               state_id = EXCLUDED.state_id,
               project_type = EXCLUDED.project_type,
               status = EXCLUDED.status,
               capacity_kw = EXCLUDED.capacity_kw,
               beneficiaries_estimate = EXCLUDED.beneficiaries_estimate,
               geom = EXCLUDED.geom,
               commissioning_year = EXCLUDED.commissioning_year,
               data_status = EXCLUDED.data_status,
               updated_at = now()`,
        [
          c.project_id,
          c.name,
          stateId,
          c.project_type,
          c.status,
          toNumber(c.capacity_kw),
          toInteger(c.beneficiaries_estimate),
          lon,
          lat,
          toInteger(c.commissioning_year),
          c.data_status,
        ],
      );
    }

    await client.query("COMMIT");
    console.log(
      `Imported ${indicators.rows.length} state indicator rows and ${projects.rows.length} project rows.`,
    );
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
