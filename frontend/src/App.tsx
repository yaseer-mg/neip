import React from "react";
import { createRoot } from "react-dom/client";
import "./styles/tokens.css";
import "./styles/global.css";
import { FilterProvider } from "../context/FilterContext";
import { Dashboard } from "./pages/Dashboard";

const content = (
  <React.Fragment>
    <Dashboard />
  </React.Fragment>
);

const root = document.getElementById("root");
if (root) {
  const r = createRoot(root);
  r.render(
    <FilterProvider>{content}</FilterProvider>
  );
}
