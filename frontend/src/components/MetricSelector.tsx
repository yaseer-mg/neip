import React from "react";
import { useFilterContext } from "../context/FilterContext";

export const MetricSelector: React.FC = () => {
  const { metric, setMetric, metrics } = useFilterContext();

  return (
    <div style={{ margin: "1rem 0" }}>
      <label htmlFor="metric-select" style={{ fontWeight: "bold", marginBottom: "0.5rem" }}>Metric</label>
      <select
        id="metric-select"
        value={metric}
        onChange={(e) => setMetric(e.target.value)}
        style={{ padding: "0.5rem", fontSize: "1rem" }}
      >
        <option value="">-- Select Metric --</option>
        {metrics.map((item) => (
          <option key={item.key} value={item.key}>
            {item.label}
          </option>
        ))}
      </select>
    </div>
  );
};
