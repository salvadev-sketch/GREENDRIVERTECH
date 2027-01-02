import { FormEvent, ReactNode, useEffect, useMemo, useState } from "react";
import { onIdTokenChanged, signInWithEmailAndPassword, signOut as fbSignOut } from "firebase/auth";
import { Link } from "react-router-dom";
import { auth } from "../firebase";
import TableCards from "./TableCards";
import StaffLogin from "./StaffLogin";
import ChangePassword from "./ChangePassword";
import { DASHBOARD_ROLES, isStaffRole, StaffRole } from "../../../shared/roles";

export type Dashboard = keyof typeof DASHBOARD_ROLES;
export interface AdminCtx { headers: Record<string, string>; role: StaffRole; signOut: () => void }

type Session = { token: string; role: StaffRole } | "loading" | "none" | "customer" | "forbidden" | "change";

/** Sign-in for dashboards (Staff ID for shop and garage, email for sellers). The server checks the role again on every request. */
export default function AdminGate({ role, title, children }: { role: Dashboard; title: string; children: (admin: AdminCtx) => ReactNode }) {
  const [session, setSession] = useState<Session>("loading");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  // Fires on sign-in, sign-out and each hourly token refresh, so the Bearer token never goes stale.
  useEffect(() => onIdTokenChanged(auth, async (user) => {
    if (!user) return setSession("none");
    const result = await user.getIdTokenResult();
    const userRole = result.claims.role;
    // Shop and garage: anyone without a staff role (a customer or seller) gets the Staff ID form.
    if (role !== "seller" && (!isStaffRole(userRole) || userRole === "seller")) return setSession("customer");
    const allowed = isStaffRole(userRole) && (DASHBOARD_ROLES[role] as readonly string[]).includes(userRole);
    if (allowed && result.claims.mustChange) return setSession("change");
    setSession(allowed ? { token: result.token, role: userRole as StaffRole } : "forbidden");
  }), [role]);

  const signOut = () => { void fbSignOut(auth); };
  const admin = useMemo<AdminCtx | null>(
    () => (typeof session === "object" ? { headers: { Authorization: `Bearer ${session.token}` }, role: session.role, signOut } : null),
    [session],
  );

  const login = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    try { await signInWithEmailAndPassword(auth, email, password); setPassword(""); }
    catch { setError("Wrong email or password."); }
  };

  if (admin) return <TableCards>{children(admin)}</TableCards>;
  if (session === "loading") return <main className="container"><p className="empty" style={{ marginTop: 32 }}>Loading...</p></main>;
  if (session === "change") return <ChangePassword />;
  if (role !== "seller" && (session === "none" || session === "customer")) return <StaffLogin title={title} replaces={session === "customer"} />;
  if (session === "forbidden") {
    return (
      <main className="container" style={{ padding: "56px 24px 96px", maxWidth: 520 }}>
        <h1 style={{ fontSize: 36 }}>{title}</h1>
        <p className="msg-err" role="alert">Your account does not have access to this dashboard.</p>
        {role === "seller" && <p className="muted">Not a seller yet, or still waiting for approval? <Link to="/sell"><b>Check your application</b></Link></p>}
        <button className="btn btn-outline" onClick={signOut}>Sign out</button>
      </main>
    );
  }
  return (
    <main className="container" style={{ padding: "56px 24px 96px", maxWidth: 520 }}>
      <h1 style={{ fontSize: 36 }}>{title}</h1>
      <form className="card-gray" onSubmit={login}>
        <label className="field">Email<input type="email" required autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} /></label>
        <label className="field">Password<input type="password" required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} /></label>
        <button className="btn btn-primary" type="submit">Sign in</button>
        {error && <p className="msg-err" role="alert">{error}</p>}
      </form>
    </main>
  );
}
