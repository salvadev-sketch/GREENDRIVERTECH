import { FormEvent, useState } from "react";
import { createUserWithEmailAndPassword, signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "../../firebase";
import MyOrders from "./MyOrders";
import { Claim, MyCars, MyChina } from "./MyOther";
import { useCustomer } from "./useCustomer";

const tabs = [["orders", "My orders"], ["china", "China requests"], ["cars", "My cars"], ["claim", "Link an order"]] as const;

/** Customer account: sign in (or make an account), then see orders and their steps, pay, confirm receipt, China requests and cars. Buying without an account still works. */
export default function Account() {
  const { user, call } = useCustomer();
  const [tab, setTab] = useState<(typeof tabs)[number][0]>("orders");
  const [mode, setMode] = useState<"login" | "new">("login");
  const [f, setF] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault(); setError(""); setBusy(true);
    try {
      if (mode === "new") await createUserWithEmailAndPassword(auth, f.email, f.password);
      else await signInWithEmailAndPassword(auth, f.email, f.password);
    } catch { setError(mode === "new" ? "Could not create the account. Use a valid email and a password of at least 6 characters." : "Wrong email or password."); }
    setBusy(false);
  };

  return (
    <main className="container" style={{ padding: "56px 24px 96px", maxWidth: 760 }}>
      <h1 style={{ fontSize: 40, margin: "0 0 8px" }}>My account</h1>
      {user === undefined ? <p className="empty">Loading...</p> : !user ? (
        <>
          <p className="muted">Sign in to follow your orders and confirm when you receive them. You can also buy without an account.</p>
          <form className="card-gray" onSubmit={submit} style={{ maxWidth: 480 }}>
            <div className="tabs" style={{ marginTop: 0 }}>
              <button type="button" className={`btn ${mode === "login" ? "btn-primary" : "btn-light"}`} onClick={() => setMode("login")}>Sign in</button>
              <button type="button" className={`btn ${mode === "new" ? "btn-primary" : "btn-light"}`} onClick={() => setMode("new")}>New account</button>
            </div>
            <label className="field">Email<input type="email" required autoComplete="username" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></label>
            <label className="field">Password<input type="password" required minLength={6} autoComplete={mode === "new" ? "new-password" : "current-password"} value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} /></label>
            <button className="btn btn-primary" type="submit" disabled={busy}>{mode === "new" ? "Create account" : "Sign in"}</button>
            {error && <p className="msg-err" role="alert" style={{ margin: 0 }}>{error}</p>}
          </form>
        </>
      ) : (
        <>
          <p className="muted">Signed in as {user.email}</p>
          <div className="tabs" style={{ marginTop: 0 }}>
            {tabs.map(([id, label]) => <button key={id} type="button" className={`btn ${tab === id ? "btn-primary" : "btn-light"}`} onClick={() => setTab(id)}>{label}</button>)}
          </div>
          {tab === "orders" && <MyOrders call={call} />}
          {tab === "china" && <MyChina call={call} />}
          {tab === "cars" && <MyCars call={call} />}
          {tab === "claim" && <Claim call={call} />}
        </>
      )}
    </main>
  );
}
