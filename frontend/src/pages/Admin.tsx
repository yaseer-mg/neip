import { Navigate } from "react-router-dom";
import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import UploadForm from "../components/admin/UploadForm";
import UploadHistory from "../components/admin/UploadHistory";
export default function Admin() { const { user, loading, logout } = useAuth(); const [refresh, setRefresh] = useState(0); if (loading) return <main className="admin-page">Loading…</main>; if (!user) return <Navigate to="/admin/login" replace />; return <main className="admin-page"><div className="admin-shell"><section className="admin-hero"><div><span className="eyebrow">NEIP workspace</span><h1>Data administration</h1><p>Manage demonstration datasets and review validation history.</p></div><div className="admin-user"><span>{user.email}</span><button type="button" onClick={logout}>Log out</button></div></section><UploadForm token={localStorage.getItem("neip_admin_token") ?? ""} onImported={() => setRefresh((value) => value + 1)} /><div className="admin-history" key={refresh}><UploadHistory token={localStorage.getItem("neip_admin_token") ?? ""} /></div></div></main>; }
