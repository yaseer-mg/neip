import React, { createContext, useContext, useState } from "react";

export type FilterContextType = {
  metric: string;
  year: number;
  selectedStateCode: string;
  searchText: string;
  accessRange: [number, number];
  compareList: string[];
};

export const FilterContext = createContext<FilterContextType | undefined>(undefined);

export const useFilterContext = () => {
  const ctx = useContext(FilterContext);
  if (!ctx) throw new Error("useFilterContext must be used within a FilterContext.Provider");
  return ctx;
};

export const FilterProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [metric, setMetric] = useState<string>("electricity_access_pct");
  const [year, setYear] = useState<number>(2025);
  const [selectedStateCode, setSelectedStateCode] = useState<string>("");
  const [searchText, setSearchText] = useState<string>("");
  const [accessRange, setAccessRange] = useState<[number, number]>([0, 100]);
  const [compareList, setCompareList] = useState<string[]>([]);

  return (
    <FilterContext.Provider
      value={{ metric, year, selectedStateCode, searchText, accessRange, compareList }}
    >
      {children}
    </FilterContext.Provider>
  );
};
