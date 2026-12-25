import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

export default function LoginForm() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState(""); const [password, setPassword] = useState(""); const [error, setError] = useState<string | null>(null); const [busy, setBusy] = useState(false);
  async function submit(event: FormEvent) { event.preventDefault(); setError(null); setBusy(true); try { await login(email, password); navigate("/admin", { replace: true }); } catch { setError("Invalid email or password."); } finally { setBusy(false); } }
  return <form onSubmit={submit} className="admin-form login-card"><div className="login-mark">N</div><span className="eyebrow">NEIP workspace</span><h1>Welcome back</h1><p className="login-intro">Sign in to manage datasets and review upload history.</p><label>Email<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required autoComplete="username" placeholder="admin@example.com" /></label><label>Password<input type="password" value={password} onChange={(event) => setPassword(event.target.value)} required autoComplete="current-password" placeholder="Enter your password" /></label>{error && <p role="alert">{error}</p>}<button type="submit" disabled={busy}>{busy ? "Signing in…" : "Sign in to admin"}</button></form>;
}
