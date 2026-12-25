import React from "react";
import DefaultDemoBanner from "../components/layout/DemoBanner";
import DefaultHeader from "../components/layout/Header";
import DefaultFooter from "../components/layout/Footer";
export default function About() {
  return (
    <main style={{ padding: "1rem" }}>
      <DefaultDemoBanner />
      <DefaultHeader />
      <div style={{ maxWidth: "80rem", margin: "2rem auto" }}>
        <h1>About NEIP</h1>
        <p>Nigeria Energy Intelligence Platform (NEIP) prototype — a miniature dashboard showing electricity access and related energy indicators across Nigeria's 36 states + FCT, with an admin area for uploading datasets.</p>
        <p><strong>Data:</strong> Synthetic dataset for software testing only (36 states + FCT, year 2025). Not official statistics.</p>
        <p><strong>Fields:</strong> population_millions, electricity_access_pct, grid_supply_reliability_pct, clean_cooking_access_pct, mini_grid_sites, solar_public_facility_projects, avg_tariff_ngn_kwh, data_status, reporting_year.</p>
        <p><strong>Limitations:</strong> Points not boundaries; single year (2025 only); all values fictional.</p>
      </div>
      <DefaultFooter />
    </main>
  );
}
