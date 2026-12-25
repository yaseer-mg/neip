import { useApi } from "../../hooks/useApi";
import { useFilterContext } from "../../context/FilterContext";
import Loading from "../common/Loading";
import ErrorState from "../common/ErrorState";
import EmptyState from "../common/EmptyState";

type Detail = { code: string; name: string; reporting_year: number; population_millions: number | null; electricity_access_pct: number | null; grid_supply_reliability_pct: number | null; clean_cooking_access_pct: number | null; mini_grid_sites: number | null; solar_public_facility_projects: number | null; avg_tariff_ngn_kwh: number | null; data_status: string; project_count: number };

export default function StateDetail() {
  const { selectedStateCode, year } = useFilterContext();
  const detail = useApi<Detail>(`/api/states/${selectedStateCode}?year=${year}`, { retries: 0 });
  if (!selectedStateCode) return <EmptyState message="Select a state to view its details." />;
  if (detail.loading) return <Loading />;
  if (detail.error) return <ErrorState message="State details could not be loaded." onRetry={detail.retry} />;
  if (!detail.data) return null;
  const fields: [string, string | number | null][] = [["Reporting year", detail.data.reporting_year], ["Population (millions)", detail.data.population_millions], ["Electricity access (%)", detail.data.electricity_access_pct], ["Grid reliability (%)", detail.data.grid_supply_reliability_pct], ["Clean cooking access (%)", detail.data.clean_cooking_access_pct], ["Mini-grid sites", detail.data.mini_grid_sites], ["Solar public facility projects", detail.data.solar_public_facility_projects], ["Average tariff (NGN/kWh)", detail.data.avg_tariff_ngn_kwh], ["Projects", detail.data.project_count], ["Data status", detail.data.data_status]];
  return <aside className="state-detail" aria-labelledby="state-detail-heading"><h2 id="state-detail-heading">{detail.data.name}</h2><dl>{fields.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value ?? "—"}</dd></div>)}</dl></aside>;
}
