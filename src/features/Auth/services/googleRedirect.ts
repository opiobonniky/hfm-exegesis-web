import { firebaseConfig } from "@/firebaseConfiguration/config";

const key = "google_redirect_session";
const lifetime = 15 * 60 * 1000;
export const GOOGLE_CALLBACK_PATH = "/auth/google/callback";
interface PendingRedirect {
  sessionId: string;
  state: string;
  returnSearch: string;
  returnState?: unknown;
  createdAt: number;
}

function pending(): PendingRedirect | null {
  const stored = sessionStorage.getItem(key);
  if (!stored) return null;
  try {
    const value = JSON.parse(stored);
    if (typeof value.sessionId === "string" && typeof value.state === "string" &&
        typeof value.returnSearch === "string" && typeof value.createdAt === "number" &&
        Date.now() - value.createdAt >= 0 && Date.now() - value.createdAt < lifetime) {
      return value;
    }
  } catch { /* Ignore invalid or expired local state. */ }
  sessionStorage.removeItem(key);
  return null;
}

export function googleReturnSearch() {
  return pending()?.returnSearch ?? window.location.search;
}

export function googleReturnState() {
  return pending()?.returnState;
}

async function firebaseRequest(action: string, body: object) {
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 30000);
  try {
    const response = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:${action}?key=${encodeURIComponent(firebaseConfig.apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "omit",
        body: JSON.stringify(body),
        signal: controller.signal,
      },
    );
    const data = await response.json();
    if (!response.ok || data.error || data.errorMessage) {
      throw new Error(data.error?.message || data.errorMessage || "Google sign-in failed.");
    }
    return data;
  } finally {
    window.clearTimeout(timeout);
  }
}

/** Firebase exchanges the code server-side; no client secret belongs in the SPA. */
export async function createGoogleRedirect(returnState?: unknown): Promise<string> {
  const data = await firebaseRequest("createAuthUri", {
    providerId: "google.com",
    continueUri: `${window.location.origin}${GOOGLE_CALLBACK_PATH}`,
    oauthScope: "openid email profile",
    customParameter: { prompt: "select_account" },
  });
  const uri = new URL(data.authUri);
  const state = uri.searchParams.get("state");
  if (uri.origin !== "https://accounts.google.com" || !state ||
      typeof data.sessionId !== "string" || !data.sessionId) {
    throw new Error("Google did not return a valid account-selection URL.");
  }
  // Store only the short-lived exchange/session state, never tokens.
  sessionStorage.setItem(key, JSON.stringify({
    sessionId: data.sessionId,
    state,
    returnSearch: window.location.search,
    returnState,
    createdAt: Date.now(),
  } satisfies PendingRedirect));
  return uri.href;
}

/** Exchange only a callback tied to this tab's original login attempt. */
export async function finishGoogleRedirect(): Promise<string | null> {
  const url = new URL(window.location.href);
  const isCallback = url.searchParams.has("state") &&
    (url.searchParams.has("code") || url.searchParams.has("error"));
  if (!isCallback) return null;
  const saved = pending();
  const requestUri = url.href;
  // Don't leave the authorization code in history, router links or referrers.
  window.history.replaceState(window.history.state, "", `${url.pathname}${saved?.returnSearch ?? ""}`);
  sessionStorage.removeItem(key);
  if (!saved || url.searchParams.get("state") !== saved.state) {
    throw new Error("Google sign-in session expired or did not match. Please try again.");
  }
  if (url.searchParams.has("error")) {
    if (url.searchParams.get("error") === "access_denied") return null;
    throw new Error("Google could not complete sign-in. Please try again.");
  }
  const result = await firebaseRequest("signInWithIdp", {
    requestUri,
    sessionId: saved.sessionId,
    returnSecureToken: true,
    returnIdpCredential: true,
  });
  if (result.needConfirmation || result.mfaPendingCredential ||
      result.providerId !== "google.com" ||
      typeof result.oauthIdToken !== "string" || !result.oauthIdToken) {
    throw new Error("Google could not finish account verification. Please use email sign-in or contact support.");
  }
  // This is Google's ID token, NOT Firebase's idToken. Backend validates it.
  return result.oauthIdToken;
}
