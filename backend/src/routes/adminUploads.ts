import { Router } from "express";
import multer from "multer";
import { z } from "zod";
import { requireAuth } from "../middleware/auth.js";
import { pool, queryWithRetry } from "../db/pool.js";
import { parseUploadFile, FileParseError } from "../services/upload/parseFile.js";
import { validateRows } from "../services/upload/validators.js";
import type { DatasetType } from "../types/rows.js";

export const adminUploadsRouter = Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } });
const datasetTypeSchema = z.enum(["state_indicators", "projects"]);

adminUploadsRouter.post("/uploads", requireAuth, upload.single("file"), async (req, res) => {
  const parsedType = datasetTypeSchema.safeParse(req.body.datasetType);
  if (!parsedType.success) {
    res.status(400).json({ error: { code: "VALIDATION_ERROR", message: "datasetType must be state_indicators or projects" } });
    return;
  }
  if (!req.file) {
    res.status(400).json({ error: { code: "FILE_REQUIRED", message: "A file field is required" } });
    return;
  }
  if (!/\.(csv|xlsx)$/i.test(req.file.originalname)) {
    res.status(400).json({ error: { code: "UNSUPPORTED_FILE_TYPE", message: "Only .xlsx and .csv files are supported" } });
    return;
  }
  try {
    const file = parseUploadFile(req.file.buffer, req.file.originalname, parsedType.data);
    if (file.rows.length > 5000) {
      res.status(400).json({ error: { code: "TOO_MANY_ROWS", message: "Uploads are limited to 5,000 rows" } });
      return;
    }
    const states = await queryWithRetry<{ name: string }>("SELECT name FROM states");
    const report = validateRows(file, parsedType.data as DatasetType, new Set(states.rows.map((row) => row.name.trim().toLowerCase())));
    const dryRun = req.query.dryRun !== "false";
    if (dryRun) {
      res.json({ dryRun, datasetType: parsedType.data, ...report, uploadId: null });
      return;
    }
    const rejectedRows = new Set(report.errors.map((entry) => entry.row));
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      const uploadResult = await client.query<{ id: number }>(
        `INSERT INTO uploads (filename, dataset_type, uploaded_by, rows_total, rows_accepted, rows_rejected, errors)
         VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING id`,
        [req.file.originalname, parsedType.data, req.user?.id ?? null, report.rowsTotal, report.rowsAccepted, report.rowsRejected, JSON.stringify(report.errors)],
      );
      const uploadId = uploadResult.rows[0].id;
      const stateIds = await client.query<{ id: number; name: string }>("SELECT id, name FROM states");
      const stateMap = new Map(stateIds.rows.map((row) => [row.name.trim().toLowerCase(), row.id]));
      for (const row of file.rows) {
        if (rejectedRows.has(row.rowNumber)) continue;
        const c = row.cells;
        const stateId = stateMap.get(c.state.trim().toLowerCase());
        if (stateId === undefined) continue;
        const n = (key: string) => c[key] === undefined || c[key] === "" ? null : Number(c[key]);
        if (parsedType.data === "state_indicators") {
          await client.query(`INSERT INTO state_indicators (state_id, reporting_year, population_millions, electricity_access_pct, grid_supply_reliability_pct, clean_cooking_access_pct, mini_grid_sites, solar_public_facility_projects, avg_tariff_ngn_kwh, data_status, upload_id)
            VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) ON CONFLICT (state_id, reporting_year) DO UPDATE SET population_millions=EXCLUDED.population_millions, electricity_access_pct=EXCLUDED.electricity_access_pct, grid_supply_reliability_pct=EXCLUDED.grid_supply_reliability_pct, clean_cooking_access_pct=EXCLUDED.clean_cooking_access_pct, mini_grid_sites=EXCLUDED.mini_grid_sites, solar_public_facility_projects=EXCLUDED.solar_public_facility_projects, avg_tariff_ngn_kwh=EXCLUDED.avg_tariff_ngn_kwh, data_status=EXCLUDED.data_status, upload_id=EXCLUDED.upload_id, updated_at=now()`, [stateId, n("reporting_year"), n("population_millions"), n("electricity_access_pct"), n("grid_supply_reliability_pct"), n("clean_cooking_access_pct"), n("mini_grid_sites"), n("solar_public_facility_projects"), n("avg_tariff_ngn_kwh"), c.data_status, uploadId]);
        } else {
          await client.query(`INSERT INTO projects (project_id, name, state_id, project_type, status, capacity_kw, beneficiaries_estimate, geom, commissioning_year, data_status, upload_id)
            VALUES ($1,$2,$3,$4,$5,$6,$7,ST_SetSRID(ST_MakePoint($8::float8,$9::float8),4326),$10,$11,$12) ON CONFLICT (project_id) DO UPDATE SET name=EXCLUDED.name, state_id=EXCLUDED.state_id, project_type=EXCLUDED.project_type, status=EXCLUDED.status, capacity_kw=EXCLUDED.capacity_kw, beneficiaries_estimate=EXCLUDED.beneficiaries_estimate, geom=EXCLUDED.geom, commissioning_year=EXCLUDED.commissioning_year, data_status=EXCLUDED.data_status, upload_id=EXCLUDED.upload_id, updated_at=now()`, [c.project_id, c.name, stateId, c.project_type, c.status, n("capacity_kw"), n("beneficiaries_estimate"), n("longitude"), n("latitude"), n("commissioning_year"), c.data_status, uploadId]);
        }
      }
      await client.query("COMMIT");
      res.json({ dryRun, datasetType: parsedType.data, ...report, uploadId });
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally { client.release(); }
  } catch (error) {
    if (error instanceof FileParseError) {
      res.status(400).json({ error: { code: error.code, message: error.message } });
      return;
    }
    res.status(500).json({ error: { code: "INTERNAL_ERROR", message: "Could not validate upload" } });
  }
});

adminUploadsRouter.get("/uploads", requireAuth, async (_req, res) => {
  try {
    const result = await queryWithRetry(`SELECT id, filename, dataset_type AS "datasetType", uploaded_by AS "uploadedBy", rows_total AS "rowsTotal", rows_accepted AS "rowsAccepted", rows_rejected AS "rowsRejected", errors, created_at AS "createdAt" FROM uploads ORDER BY created_at DESC LIMIT 50`);
    res.json(result.rows);
  } catch { res.status(500).json({ error: { code: "INTERNAL_ERROR", message: "Could not fetch upload history" } }); }
});
