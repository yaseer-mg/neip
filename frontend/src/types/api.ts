export type HealthResponse = {
  status: string;
  time: string;
};

export type MetaResponse = {
  years: number[];
  metrics: { key: string; label: string; unit: string }[];
  demoNotice: string;
  dataStatus: string[];
  counts: { states: number; indicators: number; projects: number };
};

export type SummaryResponse = {
  year: number;
  stateCount: number;
  electricityAccess: {
    simpleAverage: number | string;
    populationWeightedAverage: number | string;
    highest: { state: string; code: string; value: number };
    lowest: { state: string; code: string; value: number };
    statesBelow50: number;
  };
  totalMiniGridSites: number;
  totalProjects: number;
  dataStatus: string[];
};

export type RankingResponse = {
  metric: string;
  year: number;
  order: "asc" | "desc";
  items: { code: string; state: string; value: number; dataStatus: string }[];
};
