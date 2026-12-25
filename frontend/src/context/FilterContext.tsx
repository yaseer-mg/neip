import React, { createContext, useContext, useState } from "react";
import { useApi } from "../hooks/useApi";
import type { MetaResponse } from "../types/api";

export type FilterContextType = {
  metric: string;
  year: number;
  selectedStateCode: string;
  searchText: string;
  accessRange: [number, number];
  compareList: string[];
  setMetric: (metric: string) => void;
  setYear: (year: number) => void;
  setSelectedStateCode: (code: string) => void;
  setSearchText: (text: string) => void;
  setAccessRange: (range: [number, number]) => void;
  setCompareList: (codes: string[]) => void;
  metrics: MetaResponse["metrics"];
  years: number[];
  metadataLoading: boolean;
  metadataError: Error | null;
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
  const metadata = useApi<MetaResponse>("/api/meta");

  return (
    <FilterContext.Provider
      value={{ metric, year, selectedStateCode, searchText, accessRange, compareList,
        setMetric, setYear, setSelectedStateCode, setSearchText, setAccessRange, setCompareList,
        metrics: metadata.data?.metrics ?? [], years: metadata.data?.years ?? [],
        metadataLoading: metadata.loading, metadataError: metadata.error }}
    >
      {children}
    </FilterContext.Provider>
  );
};
