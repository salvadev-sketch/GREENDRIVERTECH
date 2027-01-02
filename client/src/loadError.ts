import { ApiError } from "./api";

/** Sign out only when the server refuses the session. A slow or sleeping server must not sign anyone out. */
export function onLoadError(e: unknown, signOut: () => void) {
  if (e instanceof ApiError && e.status === 401) signOut();
  else window.alert("Could not load. Check your connection and refresh the page.");
}
