import { useApi } from "../hooks/useApi";
import Loading from "../components/common/Loading";
import ErrorState from "../components/common/ErrorState";
import type { MetaResponse } from "../types/api";

export default function About() {
  const meta = useApi<MetaResponse>("/api/meta");
  return (
    <main className="about-page">
      <div className="about-shell">
        <section className="about-hero"><span className="eyebrow">Nigeria Energy Intelligence Platform</span><h1>Making energy data easier to understand.</h1><p>Explore electricity access and related energy indicators across Nigeria&apos;s 36 states and the Federal Capital Territory through one clear, interactive view.</p></section>
        <div className="about-grid">
        <section className="about-card"><h2>Data and provenance</h2><p>All values in this prototype dataset are synthetic and intended for software demonstration and testing. They are not official statistics and must not be used for policy, investment, or operational decisions.</p></section>
        <section className="about-card"><h2>Methodology</h2><p>State locations are reference points for map display, not administrative boundaries. Dashboard averages use state indicator rows, while population-weighted values use the synthetic population field.</p></section>
        </div>
        {meta.loading && <Loading />}
        {meta.error && <ErrorState message="Metadata could not be loaded." onRetry={meta.retry} />}
        {meta.data && <>
          <section className="about-card about-metadata"><div><span className="eyebrow">Dataset coverage</span><h2>At a glance</h2></div><p><strong>Reporting years</strong><span>{meta.data.years.join(", ") || "No years available"}</span></p><p><strong>Data status</strong><span>{meta.data.dataStatus.join(", ") || "None reported"}</span></p></section>
          <section className="about-card"><h2>Indicators</h2><ul className="indicator-list">
            {meta.data.metrics.map((metric) => <li key={metric.key}>{metric.label} ({metric.unit})</li>)}
          </ul></section>
        </>}
        <p className="about-note">The dataset may contain a limited number of reporting years and does not represent measured national or state performance. Each record retains a data-status value so users can see the provenance label supplied with the dataset.</p>
      </div>
    </main>
  );
}
