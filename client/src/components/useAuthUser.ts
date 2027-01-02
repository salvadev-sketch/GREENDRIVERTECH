import { useEffect, useState } from "react";

/** Tells the navbar if someone is signed in. Loads Firebase on demand and fails quietly when it is not configured (local dev without .env). */
export function useAuthUser() {
  const [signedIn, setSignedIn] = useState(false);
  const [role, setRole] = useState<string>();
  const [signOut, setSignOut] = useState<(() => void) | null>(null);

  useEffect(() => {
    let off: (() => void) | undefined;
    let alive = true;
    (async () => {
      try {
        const [{ auth }, fb] = await Promise.all([import("../firebase"), import("firebase/auth")]);
        if (!alive) return;
        off = fb.onAuthStateChanged(auth, async (u) => {
          setSignedIn(!!u);
          setRole(u ? ((await u.getIdTokenResult()).claims.role as string | undefined) : undefined);
        });
        setSignOut(() => () => { void fb.signOut(auth); });
      } catch { /* Firebase not configured: show "Sign in" only */ }
    })();
    return () => { alive = false; off?.(); };
  }, []);

  return { signedIn, signOut, role };
}
