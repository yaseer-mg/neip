export type ErrorBody = {
  error: { code: string; message: string };
};

export type MetricInfo = {
  key: string;
  label: string;
  unit: string;
};

export type MetaResponse = {
  years: number[];
  metrics: MetricInfo[];
  demoNotice: string;
  dataStatus: string[];
  counts: { states: number; indicators: number; projects: number };
};

export type StateIndicatorItem = {
  code: string;
  name: string;
  reportingYear: number;
  populationMillions: number | null;
  electricityAccessPct: number | null;
  gridSupplyReliabilityPct: number | null;
  cleanCookingAccessPct: number | null;
  miniGridSites: number | null;
  solarPublicFacilityProjects: number | null;
  avgTariffNgnKwh: number | null;
  dataStatus: string;
};

export type StateDetailResponse = StateIndicatorItem & {
  projectCount: number;
};

export type SummaryResponse = {
  year: number;
  stateCount: number;
  electricityAccess: {
    simpleAverage: number;
    populationWeightedAverage: number;
    highest: { state: string; code: string; value: number };
    lowest: { state: string; code: string; value: number };
    statesBelow50: number;
  };
  totalMiniGridSites: number;
  totalProjects: number;
  dataStatus: string[];
};

export type RankingItem = {
  code: string;
  state: string;
  value: number;
  dataStatus: string;
};

export type RankingResponse = {
  metric: string;
  year: number;
  order: "asc" | "desc";
  items: RankingItem[];
};

export type ProjectItem = {
  projectId: string;
  name: string;
  stateCode: string;
  state: string;
  projectType: string;
  status: string;
  capacityKw: number | null;
  beneficiariesEstimate: number | null;
  commissioningYear: number | null;
  dataStatus: string;
};

export type ProjectListResponse = {
  items: ProjectItem[];
  total: number;
  page: number;
  pageSize: number;
};

export type GeoFeature = {
  type: "Feature";
  geometry: { type: "Point"; coordinates: [number, number] };
  properties: Record<string, unknown>;
};

export type GeoFeatureCollection = {
  type: "FeatureCollection";
  features: GeoFeature[];
};

export type ValidationIssue = {
  row: number;
  column: string;
  value: string | number | null;
  message: string;
  severity: "error" | "warning";
};

export type UploadReportResponse = {
  dryRun: boolean;
  datasetType: "state_indicators" | "projects";
  rowsTotal: number;
  rowsAccepted: number;
  rowsRejected: number;
  errors: ValidationIssue[];
  warnings: ValidationIssue[];
  uploadId: number | null;
};

export type UploadHistoryItem = {
  id: number;
  filename: string;
  datasetType: string;
  uploadedBy: number | null;
  rowsTotal: number;
  rowsAccepted: number;
  rowsRejected: number;
  errors: ValidationIssue[];
  createdAt: string;
};

export type LoginResponse = { token: string; expiresIn: string };
export type AuthMeResponse = { id: number; email: string };
