import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { getJSON, postJSON } from "../api/client";
import type { AuthMeResponse, LoginResponse } from "../types/api";

type AuthContextValue = { user: AuthMeResponse | null; loading: boolean; login: (email: string, password: string) => Promise<void>; logout: () => void };
const AuthContext = createContext<AuthContextValue | undefined>(undefined);
export const useAuth = () => { const value = useContext(AuthContext); if (!value) throw new Error("useAuth must be used within AuthProvider"); return value; };

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState(() => localStorage.getItem("neip_admin_token"));
  const [user, setUser] = useState<AuthMeResponse | null>(null);
  const [loading, setLoading] = useState(Boolean(token));
  useEffect(() => { if (!token) return; getJSON<AuthMeResponse>("/api/auth/me", { retries: 0, token }).then(setUser).catch(() => { localStorage.removeItem("neip_admin_token"); setToken(null); }).finally(() => setLoading(false)); }, [token]);
  async function login(email: string, password: string) {
    const result = await postJSON<LoginResponse>("/api/auth/login", { email, password });
    localStorage.setItem("neip_admin_token", result.token);
    setToken(result.token);
    const profile = await getJSON<AuthMeResponse>("/api/auth/me", { retries: 0, token: result.token });
    setUser(profile);
    setLoading(false);
  }
  function logout() { localStorage.removeItem("neip_admin_token"); setToken(null); setUser(null); }
  return <AuthContext.Provider value={{ user, loading, login, logout }}>{children}</AuthContext.Provider>;
}
