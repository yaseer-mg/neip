import { useApi } from "../../hooks/useApi";
import Loading from "../common/Loading";
import ErrorState from "../common/ErrorState";
import type { SummaryResponse } from "../../types/api";

function formatValue(value: number | string): string {
  return typeof value === "number" ? value.toFixed(1) : value;
}

export default function KpiCards() {
  const summary = useApi<SummaryResponse>("/api/summary");
  if (summary.loading) return <Loading />;
  if (summary.error) return <ErrorState message="Summary data could not be loaded." onRetry={summary.retry} />;
  if (!summary.data) return null;

  const { data } = summary;
  const cards = [
    ["Average electricity access", `${formatValue(data.electricityAccess.simpleAverage)}%`],
    ["Population-weighted access", `${formatValue(data.electricityAccess.populationWeightedAverage)}%`],
    ["Highest access", `${data.electricityAccess.highest.state} (${data.electricityAccess.highest.value}%)`],
    ["Lowest access", `${data.electricityAccess.lowest.state} (${data.electricityAccess.lowest.value}%)`],
    ["States below 50%", String(data.electricityAccess.statesBelow50)],
    ["Mini-grid sites", String(data.totalMiniGridSites)],
    ["Projects", String(data.totalProjects)],
  ];

  return (
    <section aria-labelledby="kpi-heading">
      <h2 id="kpi-heading">In the demo dataset ({data.year})</h2>
      <div className="kpi-grid">
        {cards.map(([label, value]) => <article className="kpi-card" key={label}>
          <h3>{label}</h3>
          <p>{value}</p>
        </article>)}
      </div>
    </section>
  );
}
