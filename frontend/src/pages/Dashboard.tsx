import React from "react";
import DefaultDemoBanner from "../components/layout/DemoBanner";
import DefaultHeader from "../components/layout/Header";
import DefaultFooter from "../components/layout/Footer";
import DefaultKpiCards from "../components/dashboard/KpiCards";
import DefaultRankingChart from "../components/dashboard/RankingChart";
import DefaultCompareChart from "../components/dashboard/CompareChart";

export default function Dashboard() {
  return (
    <main style={{ padding: "1rem" }}>
      <DefaultDemoBanner />
      <DefaultHeader />
      <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
        <DefaultKpiCards />
        <DefaultRankingChart />
        <DefaultCompareChart />
      </div>
      <DefaultFooter />
    </main>
  );
}
