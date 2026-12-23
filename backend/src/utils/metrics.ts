import { z } from "zod";

export const METRICS = [
  { key: "electricity_access_pct", label: "Electricity access (%)", unit: "%" },
  {
    key: "grid_supply_reliability_pct",
    label: "Grid supply reliability (%)",
    unit: "%",
  },
  {
    key: "clean_cooking_access_pct",
    label: "Clean cooking access (%)",
    unit: "%",
  },
  { key: "mini_grid_sites", label: "Mini-grid sites", unit: "sites" },
  {
    key: "solar_public_facility_projects",
    label: "Solar public facility projects",
    unit: "projects",
  },
  {
    key: "avg_tariff_ngn_kwh",
    label: "Average tariff (NGN/kWh)",
    unit: "NGN/kWh",
  },
  {
    key: "population_millions",
    label: "Population (millions, synthetic)",
    unit: "millions",
  },
] as const;

export type Metric = (typeof METRICS)[number]["key"];
export const METRIC_KEYS = METRICS.map((metric) => metric.key) as [
  Metric,
  ...Metric[],
];
export const metricEnum = z.enum(METRIC_KEYS);

export const metricByKey = new Map(METRICS.map((metric) => [metric.key, metric]));

export const DEMO_NOTICE = "Demo data — not official statistics";
