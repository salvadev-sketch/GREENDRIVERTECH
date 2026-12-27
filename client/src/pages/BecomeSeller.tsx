import { FormEvent, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { createUserWithEmailAndPassword, onAuthStateChanged, signInWithEmailAndPassword, signOut, User } from "firebase/auth";
import { auth } from "../firebase";
import { api, ApiError } from "../api";
import type { SellerStatus } from "../../../shared/types";

type Mine = { businessName: string; status: SellerStatus } | null | "loading";
const text: Record<SellerStatus, string> = {
  pending: "Your application is being reviewed. We will approve it soon, then you can list parts.",
  approved: "You are approved. You can list parts and see your orders.",
  suspended: "Your seller account is suspended. Contact us to find out why.",
};

/** Apply to sell parts on the marketplace: make an account (or sign in), then tell us about your business. */
export default function BecomeSeller() {
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null | "loading">("loading");
  const [mine, setMine] = useState<Mine>("loading");
  const [mode, setMode] = useState<"new" | "login">("new");
  const [f, setF] = useState({ email: "", password: "", businessName: "", phone: "", payoutMethod: "mtn_momo", payoutNumber: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF((p) => ({ ...p, [k]: e.target.value }));

  useEffect(() => onAuthStateChanged(auth, setUser), []);
  useEffect(() => {
    if (user === "loading") return;
    if (!user) return setMine(null);
    user.getIdToken().then((t) => api<Mine>("/sellers/me", { headers: { Authorization: `Bearer ${t}` } })).then(setMine).catch(() => setMine(null));
  }, [user]);

  const account = async (e: FormEvent) => {
    e.preventDefault(); setError(""); setBusy(true);
    try {
      if (mode === "new") await createUserWithEmailAndPassword(auth, f.email, f.password);
      else await signInWithEmailAndPassword(auth, f.email, f.password);
    } catch { setError(mode === "new" ? "Could not create the account. Use a valid email and a password of at least 6 characters." : "Wrong email or password."); }
    setBusy(false);
  };

  const apply = async (e: FormEvent) => {
    e.preventDefault(); setError(""); setBusy(true);
    try {
      const token = await (user as User).getIdToken();
      await api("/sellers/apply", { method: "POST", headers: { Authorization: `Bearer ${token}` }, body: JSON.stringify({ businessName: f.businessName, phone: f.phone, payoutMethod: f.payoutMethod, payoutNumber: f.payoutNumber }) });
      setMine({ businessName: f.businessName, status: "pending" });
    } catch (err) { setError(err instanceof ApiError ? err.message : "Could not send your application."); }
    setBusy(false);
  };

  // The seller role is added to the sign-in token only after approval, so ask for a fresh token before opening the dashboard.
  const open = async () => { await (user as User).getIdToken(true); navigate("/dashboard/seller"); };

  const signedIn = user && user !== "loading";
  return (
    <main className="container" style={{ padding: "56px 24px 96px", maxWidth: 560 }}>
      <h1 style={{ fontSize: 40 }}>Sell your parts with us</h1>
      <p className="muted">List your spare parts on our shop. Customers pay us, you hand the part over, and we pay you the sale minus our commission.</p>
      {user === "loading" || mine === "loading" ? <p className="empty">Loading...</p>
        : !signedIn ? (
          <form className="card-gray" onSubmit={account}>
            <div className="tabs" style={{ marginTop: 0 }}>
              <button type="button" className={`btn ${mode === "new" ? "btn-primary" : "btn-light"}`} onClick={() => setMode("new")}>New account</button>
              <button type="button" className={`btn ${mode === "login" ? "btn-primary" : "btn-light"}`} onClick={() => setMode("login")}>I have an account</button>
            </div>
            <label className="field">Email<input type="email" required autoComplete="username" value={f.email} onChange={set("email")} /></label>
            <label className="field">Password<input type="password" required minLength={6} autoComplete={mode === "new" ? "new-password" : "current-password"} value={f.password} onChange={set("password")} /></label>
            <button className="btn btn-primary" type="submit" disabled={busy}>{mode === "new" ? "Create account" : "Sign in"}</button>
            {error && <p className="msg-err" role="alert">{error}</p>}
          </form>
        ) : mine ? (
          <div className="card-gray stack">
            <b>{mine.businessName}</b>
            <p className={mine.status === "approved" ? "msg-ok" : "msg-err"} role="status">{text[mine.status]}</p>
            {mine.status === "approved" && <button className="btn btn-primary" onClick={open}>Open seller dashboard</button>}
            <button className="btn btn-outline" onClick={() => void signOut(auth)}>Sign out</button>
          </div>
        ) : (
          <form className="card-gray" onSubmit={apply}>
            <label className="field">Business or shop name<input required minLength={2} value={f.businessName} onChange={set("businessName")} /></label>
            <label className="field">Phone (WhatsApp)<input type="tel" required value={f.phone} onChange={set("phone")} /></label>
            <label className="field">We pay you by
              <select value={f.payoutMethod} onChange={set("payoutMethod")}><option value="mtn_momo">MTN MoMo</option><option value="airtel_money">Airtel Money</option></select>
            </label>
            <label className="field">Your MoMo or Airtel Money number<input type="tel" required value={f.payoutNumber} onChange={set("payoutNumber")} /></label>
            <p className="muted" style={{ margin: 0, fontSize: 13 }}>We send your money to this number after the customer confirms the order. The owner approves every seller before they can list parts.</p>
            <button className="btn btn-primary" type="submit" disabled={busy}>Send application</button>
            {error && <p className="msg-err" role="alert">{error}</p>}
          </form>
        )}
      <p className="muted" style={{ marginTop: 24 }}><Link to="/">Back to home</Link></p>
    </main>
  );
}
