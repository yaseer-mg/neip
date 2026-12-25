import { Navigate } from "react-router-dom";
import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import UploadForm from "../components/admin/UploadForm";
import UploadHistory from "../components/admin/UploadHistory";
export default function Admin() { const { user, loading, logout } = useAuth(); const [refresh, setRefresh] = useState(0); if (loading) return <main className="admin-page">Loading…</main>; if (!user) return <Navigate to="/admin/login" replace />; return <main className="admin-page"><h1>Admin</h1><p>Signed in as {user.email}</p><button type="button" onClick={logout}>Log out</button><UploadForm token={localStorage.getItem("neip_admin_token") ?? ""} onImported={() => setRefresh((value) => value + 1)} /><div key={refresh}><UploadHistory token={localStorage.getItem("neip_admin_token") ?? ""} /></div></main>; }
