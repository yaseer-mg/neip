import DefaultKpiCards from "../components/dashboard/KpiCards";
import DefaultRankingChart from "../components/dashboard/RankingChart";
import DefaultCompareChart from "../components/dashboard/CompareChart";
import { MetricSelector } from "../components/MetricSelector";
import { YearSelector } from "../components/YearSelector";
import { StateSearch } from "../components/StateSearch";
import AccessRange from "../components/AccessRange";
import CompareSelector from "../components/CompareSelector";
import StateTable from "../components/dashboard/StateTable";
import StateDetail from "../components/dashboard/StateDetail";
import EnergyMap from "../components/map/EnergyMap";
import { useFilterContext } from "../context/FilterContext";
import ErrorState from "../components/common/ErrorState";

export default function Dashboard() {
  const { metadataError } = useFilterContext();
  return (
    <main style={{ padding: "1rem" }}>
      <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
        {metadataError && <ErrorState message="Dashboard metadata could not be loaded." />}
        <section aria-label="Dashboard filters">
          <MetricSelector />
          <YearSelector />
          <StateSearch />
          <AccessRange />
          <CompareSelector />
        </section>
        <DefaultKpiCards />
        <EnergyMap />
        <DefaultRankingChart />
        <DefaultCompareChart />
        <StateDetail />
        <StateTable />
      </div>
    </main>
  );
}
