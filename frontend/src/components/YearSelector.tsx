import React from "react";
import { useFilterContext } from "../context/FilterContext";

export const YearSelector: React.FC = () => {
  const { year, setYear } = useFilterContext();

  const years = [2020, 2021, 2022, 2023, 2024, 2025];

  return (
    <div style={{ margin: "1rem 0" }}>
      <label style={{ fontWeight: "bold", marginBottom: "0.5rem" }}>Year</label>
      <select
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
    </div>
  );
};
