import React from "react";
import DefaultDemoBanner from "../components/layout/DemoBanner";
import DefaultHeader from "../components/layout/Header";
import DefaultFooter from "../components/layout/Footer";
export default function NotFound() {
  return (
    <main style={{ padding: "1rem", textAlign: "center" }}>
      <DefaultDemoBanner />
      <DefaultHeader />
      <h1>404 — Page not found</h1>
      <p>Sorry, the page you requested does not exist.</p>
      <DefaultFooter />
    </main>
  );
}
