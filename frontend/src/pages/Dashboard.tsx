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

export default function Dashboard() {
  return (
    <main style={{ padding: "1rem" }}>
      <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
        <section aria-label="Dashboard filters">
          <MetricSelector />
          <YearSelector />
          <StateSearch />
          <AccessRange />
          <CompareSelector />
        </section>
        <DefaultKpiCards />
        <DefaultRankingChart />
        <DefaultCompareChart />
        <StateDetail />
        <StateTable />
      </div>
    </main>
  );
}
