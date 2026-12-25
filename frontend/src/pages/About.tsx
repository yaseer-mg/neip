import { useApi } from "../hooks/useApi";
import Loading from "../components/common/Loading";
import ErrorState from "../components/common/ErrorState";
import type { MetaResponse } from "../types/api";

export default function About() {
  const meta = useApi<MetaResponse>("/api/meta");
  return (
    <main style={{ padding: "1rem" }}>
      <div style={{ maxWidth: "80rem", margin: "2rem auto" }}>
        <h1>About NEIP</h1>
        <p>NEIP is a prototype dashboard for exploring electricity access and related energy indicators across Nigeria&apos;s 36 states and the Federal Capital Territory.</p>
        <h2>Data and provenance</h2>
        <p>All values in this prototype dataset are synthetic and intended for software demonstration and testing. They are not official statistics and must not be used for policy, investment, or operational decisions.</p>
        {meta.loading && <Loading />}
        {meta.error && <ErrorState message="Metadata could not be loaded." onRetry={meta.retry} />}
        {meta.data && <>
          <p><strong>Reporting years:</strong> {meta.data.years.join(", ") || "No years available"}</p>
          <p><strong>Data status values:</strong> {meta.data.dataStatus.join(", ") || "None reported"}</p>
          <h2>Indicators</h2>
          <ul>
            {meta.data.metrics.map((metric) => <li key={metric.key}>{metric.label} ({metric.unit})</li>)}
          </ul>
        </>}
        <h2>Methodology and limitations</h2>
        <p>State locations are represented as reference points for map display. They are not administrative boundaries. Dashboard averages are calculated from the state indicator rows, and population-weighted values use the synthetic population field.</p>
        <p>The dataset may contain a limited number of reporting years and does not represent measured national or state performance. Each record retains a data-status value so users can see the provenance label supplied with the dataset.</p>
      </div>
    </main>
  );
}
