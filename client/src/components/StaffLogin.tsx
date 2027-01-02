import { FormEvent, useState } from "react";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "../firebase";
import { parseStaffId, staffEmail } from "../../../shared/staff";

/** Staff ID and password. Signing in here replaces any customer sign-in in this browser. */
export default function StaffLogin({ title, replaces }: { title: string; replaces: boolean }) {
  const [staffId, setStaffId] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const login = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    const id = parseStaffId(staffId);
    if (!id) return setError("A Staff ID looks like GD-001.");
    try { await signInWithEmailAndPassword(auth, staffEmail(id), password); }
    catch { setError("Wrong Staff ID or password, or the account is turned off."); }
  };

  return (
    <main className="container" style={{ padding: "56px 24px 96px", maxWidth: 520 }}>
      <h1 style={{ fontSize: 36 }}>{title}</h1>
      {replaces && <p className="muted">You are signed in with a customer account. Staff sign-in replaces it in this browser.</p>}
      <form className="card-gray" onSubmit={login}>
        <label className="field">Staff ID<input required autoComplete="username" autoCapitalize="characters" placeholder="GD-001" value={staffId} onChange={(e) => setStaffId(e.target.value)} /></label>
        <label className="field">Password<input type="password" required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} /></label>
        <button className="btn btn-primary" type="submit">Sign in</button>
        {error && <p className="msg-err" role="alert">{error}</p>}
        <p className="muted" style={{ margin: 0, fontSize: 13 }}>Forgot your password? Ask the owner to reset it.</p>
      </form>
    </main>
  );
}
