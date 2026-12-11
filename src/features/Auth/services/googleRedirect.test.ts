import { afterEach, beforeEach, expect, it, vi } from "vitest";
import {
  createGoogleRedirect as createLocalGoogleRedirect,
  finishGoogleRedirect as finishLocalGoogleRedirect,
  googleReturnSearch as localGoogleReturnSearch,
  googleReturnState,
} from "./googleRedirect";

vi.mock("@/firebaseConfiguration/config", () => ({ firebaseConfig: { apiKey: "public-key" } }));
const fetchMock = vi.fn();
const reply = (body: object, ok = true) => ({ ok, json: async () => body });
const chooser = "https://accounts.google.com/o/oauth2/auth?state=expected-state";

beforeEach(() => {
  vi.stubGlobal("fetch", fetchMock);
  fetchMock.mockReset();
  sessionStorage.clear();
  window.history.replaceState({}, "", "/login?next=plans&invite=INVITE");
});
afterEach(() => vi.unstubAllGlobals());

async function begin() {
  fetchMock.mockResolvedValueOnce(reply({ authUri: chooser, sessionId: "session-id" }));
  return createLocalGoogleRedirect();
}

it("creates a direct callback to the login origin and preserves the plan destination", async () => {
  expect(await begin()).toBe(chooser);
  expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toMatchObject({
    providerId: "google.com", continueUri: `${window.location.origin}/auth/google/callback`,
    customParameter: { prompt: "select_account" },
  });
  expect(localGoogleReturnSearch()).toBe("?next=plans&invite=INVITE");
});

it("stores plan selection for the callback without adding it to the URL", async () => {
  window.history.replaceState({}, "", "/login?next=plans");
  fetchMock.mockResolvedValueOnce(reply({ authUri: chooser, sessionId: "session-id" }));
  await createLocalGoogleRedirect({ billing: "year", plan: "family" });
  expect(googleReturnState()).toEqual({ billing: "year", plan: "family" });
  expect(localGoogleReturnSearch()).toBe("?next=plans");
  expect(window.location.search).not.toContain("billing");
});

it("uses the production callback without a localhost-only branch or auth helper iframe", async () => {
  const realWindow = window;
  vi.stubGlobal("window", {
    location: { origin: "https://app.exegesisproject.org", search: "" },
    setTimeout: realWindow.setTimeout.bind(realWindow),
    clearTimeout: realWindow.clearTimeout.bind(realWindow),
  });
  await begin();
  expect(JSON.parse(fetchMock.mock.calls[0][1].body).continueUri)
    .toBe("https://app.exegesisproject.org/auth/google/callback");
});

it("exchanges a matching callback and returns Google's token, not the Firebase token", async () => {
  await begin();
  window.history.replaceState({}, "", "/login?code=auth-code&state=expected-state");
  fetchMock.mockResolvedValueOnce(reply({
    providerId: "google.com", oauthIdToken: "google-token", idToken: "firebase-token",
  }));
  expect(await finishLocalGoogleRedirect()).toBe("google-token");
  expect(JSON.parse(fetchMock.mock.calls[1][1].body)).toMatchObject({
    sessionId: "session-id", requestUri: expect.stringContaining("code=auth-code"),
  });
  expect(window.location.search).toBe("?next=plans&invite=INVITE");
  expect(sessionStorage.getItem("google_redirect_session")).toBeNull();
});

it("rejects a callback from a different login session without exchanging a code", async () => {
  await begin();
  window.history.replaceState({}, "", "/login?code=auth-code&state=wrong-state");
  await expect(finishLocalGoogleRedirect()).rejects.toThrow("did not match");
  expect(fetchMock).toHaveBeenCalledTimes(1);
});

it("rejects a callback with no original session", async () => {
  window.history.replaceState({}, "", "/login?code=auth-code&state=expected-state");
  await expect(finishLocalGoogleRedirect()).rejects.toThrow("expired");
  expect(fetchMock).not.toHaveBeenCalled();
});

it("does nothing for a normal visit to Login", async () => {
  expect(await finishLocalGoogleRedirect()).toBeNull();
  expect(fetchMock).not.toHaveBeenCalled();
});

it("handles cancellation without exchanging a code", async () => {
  await begin();
  window.history.replaceState({}, "", "/login?error=access_denied&state=expected-state");
  expect(await finishLocalGoogleRedirect()).toBeNull();
  expect(fetchMock).toHaveBeenCalledTimes(1);
});

it("rejects expired login attempts", async () => {
  await begin();
  const saved = JSON.parse(sessionStorage.getItem("google_redirect_session")!);
  saved.createdAt = Date.now() - 16 * 60 * 1000;
  sessionStorage.setItem("google_redirect_session", JSON.stringify(saved));
  window.history.replaceState({}, "", "/login?code=auth-code&state=expected-state");
  await expect(finishLocalGoogleRedirect()).rejects.toThrow("expired");
  expect(fetchMock).toHaveBeenCalledTimes(1);
});

it("does not accept account-linking failures even when credentials are present", async () => {
  await begin();
  window.history.replaceState({}, "", "/login?code=auth-code&state=expected-state");
  fetchMock.mockResolvedValueOnce(reply({
    needConfirmation: true, providerId: "google.com", oauthIdToken: "google-token",
  }));
  await expect(finishLocalGoogleRedirect()).rejects.toThrow("account verification");
});

it("shows exchange failures instead of navigating as authenticated", async () => {
  await begin();
  window.history.replaceState({}, "", "/login?code=auth-code&state=expected-state");
  fetchMock.mockResolvedValueOnce(reply({ error: { message: "INVALID_SESSION_ID" } }, false));
  await expect(finishLocalGoogleRedirect()).rejects.toThrow("INVALID_SESSION_ID");
});
