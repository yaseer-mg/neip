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
export type LoginResponse = { token: string; expiresIn: string };
export type AuthMeResponse = { id: number; email: string };
export type ValidationIssue = { row: number; column: string; value: string | number | null; message: string; severity: "error" | "warning" };
export type UploadReportResponse = { dryRun: boolean; datasetType: "state_indicators" | "projects"; rowsTotal: number; rowsAccepted: number; rowsRejected: number; errors: ValidationIssue[]; warnings: ValidationIssue[]; uploadId: number | null };
export type UploadHistoryItem = { id: number; filename: string; datasetType: string; uploadedBy: number | null; rowsTotal: number; rowsAccepted: number; rowsRejected: number; errors: ValidationIssue[]; createdAt: string };
