import { FormEvent, useState } from "react";
import { signInWithEmailAndPassword, signOut } from "firebase/auth";
import { auth } from "../firebase";
import { api, ApiError } from "../api";
import { MIN_STAFF_PASSWORD } from "../../../shared/staff";

/** First sign-in (or after a reset): the temporary password must be replaced before a dashboard opens. */
export default function ChangePassword() {
  const [password, setPassword] = useState("");
  const [again, setAgain] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const save = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    const user = auth.currentUser;
    if (!user?.email) return;
    if (password !== again) return setError("The two passwords are not the same.");
    setBusy(true);
    try {
      const token = await user.getIdToken();
      await api("/staff/password", { method: "POST", headers: { Authorization: `Bearer ${token}` }, body: JSON.stringify({ password }) });
      await signInWithEmailAndPassword(auth, user.email, password); // fresh sign-in, without the "must change" mark
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Saved, but sign-in failed. Sign out and sign in with the new password.");
    }
    setBusy(false);
  };

  return (
    <main className="container" style={{ padding: "56px 24px 96px", maxWidth: 520 }}>
      <h1 style={{ fontSize: 36 }}>Choose your password</h1>
      <form className="card-gray" onSubmit={save}>
        <label className="field">New password<input type="password" required minLength={MIN_STAFF_PASSWORD} autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} /></label>
        <label className="field">New password again<input type="password" required minLength={MIN_STAFF_PASSWORD} autoComplete="new-password" value={again} onChange={(e) => setAgain(e.target.value)} /></label>
        <button className="btn btn-primary" type="submit" disabled={busy}>Save password</button>
        <button className="btn btn-outline" type="button" onClick={() => void signOut(auth)}>Sign out</button>
        {error && <p className="msg-err" role="alert">{error}</p>}
      </form>
    </main>
  );
}
