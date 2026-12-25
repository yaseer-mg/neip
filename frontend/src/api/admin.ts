import type { UploadHistoryItem, UploadReportResponse } from "../types/api";

const apiUrl = (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, "") ?? "http://localhost:4000";
export async function uploadDataset(token: string, file: File, datasetType: string, dryRun: boolean): Promise<UploadReportResponse> {
  const body = new FormData(); body.append("file", file); body.append("datasetType", datasetType);
  const response = await fetch(`${apiUrl}/api/admin/uploads?dryRun=${dryRun}`, { method: "POST", headers: { Authorization: `Bearer ${token}` }, body });
  const payload = await response.json() as UploadReportResponse | { error?: { message?: string } };
  if (!response.ok) throw new Error("error" in payload ? payload.error?.message ?? "Upload failed" : "Upload failed");
  return payload as UploadReportResponse;
}
export async function getUploadHistory(token: string): Promise<UploadHistoryItem[]> {
  const response = await fetch(`${apiUrl}/api/admin/uploads`, { headers: { Authorization: `Bearer ${token}` } });
  if (!response.ok) throw new Error("Could not load upload history");
  return response.json() as Promise<UploadHistoryItem[]>;
}
