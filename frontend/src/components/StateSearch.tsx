import React from "react";
import { useFilterContext } from "../context/FilterContext";

export const StateSearch: React.FC = () => {
  const { searchText, setSearchText } = useFilterContext();

  return (
    <div style={{ margin: "1rem 0" }}>
      <label htmlFor="state-search" style={{ fontWeight: "bold", marginBottom: "0.5rem" }}>State Search</label>
      <input
        id="state-search"
        value={searchText}
        onChange={(e) => setSearchText(e.target.value)}
        placeholder="Search state name..."
        style={{ padding: "0.5rem", fontSize: "1rem", width: "100%" }}
      />
    </div>
  );
};
