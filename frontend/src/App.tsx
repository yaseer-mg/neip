import { createRoot } from "react-dom/client";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import "./styles/tokens.css";
import "./styles/global.css";
import "leaflet/dist/leaflet.css";
import { FilterProvider } from "./context/FilterContext";
import Dashboard from "./pages/Dashboard";
import { useApi } from "./hooks/useApi";
import { useEffect } from "react";
import ServerWaking from "./components/common/ServerWaking";
import Loading from "./components/common/Loading";
import ErrorState from "./components/common/ErrorState";
import type { HealthResponse } from "./types/api";
import { AuthProvider } from "./context/AuthContext";
import AdminLogin from "./pages/AdminLogin";
import Admin from "./pages/Admin";
import About from "./pages/About";
import NotFound from "./pages/NotFound";
import Header from "./components/layout/Header";
import Footer from "./components/layout/Footer";
import DemoBanner from "./components/layout/DemoBanner";

function App() {
  const health = useApi<HealthResponse>("/api/health");
  useEffect(() => { document.title = "NEIP — Nigeria Energy Intelligence Platform"; }, []);

  return (
    <BrowserRouter>
      <DemoBanner />
      <Header />
      <div className="api-status">
        {health.waking && <ServerWaking />}
        {health.loading && !health.waking && <Loading />}
        {health.error && <ErrorState message={health.error.message} onRetry={health.retry} />}
        {health.data && <span role="status">API: {health.data.status}</span>}
      </div>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/about" element={<About />} />
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
      <Footer />
    </BrowserRouter>
  );
}

const root = document.getElementById("root");
if (root) {
  const r = createRoot(root);
  r.render(<AuthProvider><FilterProvider><App /></FilterProvider></AuthProvider>);
}
