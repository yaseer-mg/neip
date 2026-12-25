import React from "react";
import { useFilterContext } from "../context/FilterContext";

export const YearSelector: React.FC = () => {
  const { year, setYear, years, metadataLoading } = useFilterContext();

  return (
    <div style={{ margin: "1rem 0" }}>
      <label htmlFor="year-select" style={{ fontWeight: "bold", marginBottom: "0.5rem" }}>Year</label>
      <select
        id="year-select"
        value={year}
        onChange={(e) => setYear(Number(e.target.value))}
        style={{ padding: "0.5rem", fontSize: "1rem" }}
      >
        {years.map((y) => (
          <option key={y} value={y}>
            {y}
          </option>
        ))}
      </select>
      {metadataLoading && <small>Loading available years…</small>}
    </div>
  );
};
