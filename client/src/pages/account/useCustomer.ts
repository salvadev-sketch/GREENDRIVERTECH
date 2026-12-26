import { useCallback, useEffect, useState } from "react";
import { onAuthStateChanged, type User } from "firebase/auth";
import { auth } from "../../firebase";
import { api } from "../../api";

/** The signed-in customer (undefined while Firebase is loading, null when signed out) and a helper that calls the API as them. */
export function useCustomer() {
  const [user, setUser] = useState<User | null | undefined>(undefined);
  useEffect(() => onAuthStateChanged(auth, setUser), []);
  const call = useCallback(async <T,>(path: string, init: RequestInit = {}) => {
    const token = await user?.getIdToken();
    return api<T>(path, { ...init, headers: { ...(init.headers as Record<string, string> | undefined), Authorization: `Bearer ${token}` } });
  }, [user]);
  return { user, call };
}
