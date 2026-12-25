import React from "react";
import { useFilterContext } from "../context/FilterContext";

export const MetricSelector: React.FC = () => {
  const { metric, setMetric } = useFilterContext();
  const metrics = [
    "electricity_access_pct",
    "grid_supply_reliability_pct",
    "clean_cooking_access_pct",
    "mini_grid_sites",
    "solar_public_facility_projects",
    "avg_tariff_ngn_kwh",
    "population_millions",
  ];

  return (
    <div style={{ margin: "1rem 0" }}>
      <label style={{ fontWeight: "bold", marginBottom: "0.5rem" }}>Metric</label>
      <select
        value={metric}
        onChange={(e) => setMetric(e.target.value)}
        style={{ padding: "0.5rem", fontSize: "1rem" }}
      >
        <option value="">-- Select Metric --</option>
        {metrics.map((m) => (
          <option key={m} value={m}>
            {m.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())}
          </option>
        ))}
      </select>
    </div>
  );
};
