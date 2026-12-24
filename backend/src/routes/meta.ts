import { Router } from "express";
import { getAvailableYears, getDataStatuses, getCounts } from "../services/queries.js";
import { METRICS } from "../utils/metrics.js";
export const metaRouter = Router();

metaRouter.get("/meta", async (_req, res) => {
  try {
    const [years, dataStatuses, counts] = await Promise.all([
      getAvailableYears(),
      getDataStatuses(),
      getCounts(),
    ]);

    const meta = {
      years,
      metrics: METRICS.map((m) => ({
        key: m.key,
        label: m.label,
        unit: m.unit,
      })),
      demoNotice: "Demo data — not official statistics",
      dataStatus: dataStatuses,
      counts,
    };
    res.json(meta);
  } catch (error) {
    console.error("GET /api/meta error:", error);
    res.status(500).json({ error: { code: "INTERNAL_ERROR", message: "Failed to fetch metadata" } });
  }
});
