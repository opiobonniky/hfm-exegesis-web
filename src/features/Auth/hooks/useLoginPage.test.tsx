import { act, cleanup, renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { useLoginPage } from "./useLoginPage";

const mocks = vi.hoisted(() => ({
  navigate: vi.fn(), toast: vi.fn(), setUserInfo: vi.fn(),
  create: vi.fn(), finish: vi.fn(), request: vi.fn(), search: vi.fn(),
  location: { pathname: "/login", search: "", state: null as null | { billing: string; plan: string } },
  returnState: vi.fn(),
  destination: vi.fn(),
}));
const translations = {};
vi.mock("react-router-dom", () => ({
  useNavigate: () => mocks.navigate,
  useLocation: () => mocks.location,
}));
vi.mock("@/hooks/use-toast", () => ({ useToast: () => ({ toast: mocks.toast }) }));
vi.mock("@/contexts/AuthContext", () => ({
  useAuth: () => ({ setUserInfo: mocks.setUserInfo, userInfo: null, loading: false }),
}));
vi.mock("@/components/languages/languageProvider", () => ({
  useLanguage: () => ({ t: translations, lang: "en" }),
}));
vi.mock("@/services/api", () => ({ sendPostRequest: mocks.request }));
vi.mock("../services/googleRedirect", () => ({
  GOOGLE_CALLBACK_PATH: "/auth/google/callback",
  createGoogleRedirect: mocks.create, finishGoogleRedirect: mocks.finish,
  googleReturnSearch: mocks.search,
  googleReturnState: mocks.returnState,
}));
vi.mock("@/lib/utils", () => ({
  getDeviceInfo: () => ({}), getClientIP: async () => "127.0.0.1",
}));
vi.mock("@/features/Onboarding/services/onboardingService", () => ({
  getPostAuthDestination: mocks.destination, loadOnboardingState: vi.fn(),
}));

beforeEach(() => {
  vi.clearAllMocks();
  sessionStorage.clear();
  mocks.search.mockReturnValue("");
  mocks.finish.mockResolvedValue(null);
  mocks.location = { pathname: "/login", search: "", state: null };
  mocks.destination.mockResolvedValue("app");
  mocks.returnState.mockReturnValue(undefined);
});
afterEach(cleanup);

it("exchanges the callback token with the backend before navigating into the app", async () => {
  mocks.finish.mockResolvedValue("google-token");
  mocks.request.mockResolvedValue({
    returnCode: 200, returnData: { token: "session", email: "reader@example.com" },
  });
  const { result } = renderHook(useLoginPage);
  await waitFor(() => expect(mocks.navigate).toHaveBeenCalledWith("/"));
  expect(mocks.request).toHaveBeenCalledWith("auth", "google-login",
    expect.objectContaining({ idToken: "google-token" }));
  expect(mocks.setUserInfo).toHaveBeenCalled();
  expect(result.current.data.isGoogleLoading).toBe(false);
});

it("keeps the login page usable when starting Google login fails", async () => {
  mocks.create.mockRejectedValue(new Error("Google unavailable"));
  const { result } = renderHook(useLoginPage);
  await act(async () => { await result.current.actions.handleGoogleLogin(); });
  expect(mocks.navigate).not.toHaveBeenCalled();
  expect(mocks.request).not.toHaveBeenCalled();
  expect(result.current.data.isGoogleLoading).toBe(false);
});

it("reports a lost redirect result rather than navigating without authentication", async () => {
  sessionStorage.setItem("google_login_redirect_pending", "true");
  const { result } = renderHook(useLoginPage);
  await waitFor(() => expect(mocks.toast).toHaveBeenCalledWith(expect.objectContaining({
    description: expect.stringContaining("did not return a credential"),
  })));
  expect(mocks.navigate).not.toHaveBeenCalled();
  expect(result.current.data.isGoogleLoading).toBe(false);
});

it("preserves the plan destination even after callback state is consumed", async () => {
  mocks.location.pathname = "/auth/google/callback";
  mocks.search.mockReturnValue("?next=plans");
  mocks.finish.mockImplementation(async () => {
    mocks.search.mockReturnValue("");
    return "google-token";
  });
  mocks.request.mockResolvedValue({ returnCode: 200, returnData: { token: "session" } });
  renderHook(useLoginPage);
  await waitFor(() => expect(mocks.navigate).toHaveBeenCalledWith("/sower", { replace: false, state: {} }));
});

it("returns an email sign-in from Choose Family to My Plan, ignoring stale Google state", async () => {
  mocks.location.search = "?next=plans&billing=month&plan=family";
  mocks.search.mockReturnValue("");
  mocks.destination.mockResolvedValue("onboarding");
  mocks.request.mockResolvedValue({ returnCode: 200, returnData: { token: "session" } });
  const { result } = renderHook(useLoginPage);
  act(() => {
    result.current.actions.setEmail("reader@example.com");
    result.current.actions.setPassword("password");
  });
  await act(async () => {
    await result.current.actions.handleLogin({ preventDefault: vi.fn() } as any);
  });
  expect(mocks.navigate).toHaveBeenCalledWith("/sower", { replace: false, state: { billing: "month", plan: "family" } });
  expect(mocks.navigate).not.toHaveBeenCalledWith("/");
  expect(mocks.destination).not.toHaveBeenCalled();
});

it("uses updated plan query parameters when the login route stays mounted", async () => {
  const { result, rerender } = renderHook(useLoginPage);
  mocks.location.search = "?next=plans&billing=year&plan=group";
  rerender();
  act(() => {
    result.current.actions.setEmail("reader@example.com");
    result.current.actions.setPassword("password");
  });
  mocks.request.mockResolvedValue({ returnCode: 200, returnData: { token: "session" } });
  await act(async () => result.current.actions.handleLogin({ preventDefault: vi.fn() } as any));
  expect(mocks.navigate).toHaveBeenCalledWith("/sower", { replace: false, state: { billing: "year", plan: "group" } });
});

it("passes a hidden plan selection from login state to My Plan", async () => {
  mocks.location.search = "?next=plans";
  mocks.location.state = { billing: "year", plan: "family" };
  mocks.request.mockResolvedValue({ returnCode: 200, returnData: { token: "session" } });
  const { result } = renderHook(useLoginPage);
  act(() => {
    result.current.actions.setEmail("reader@example.com");
    result.current.actions.setPassword("password");
  });
  await act(async () => result.current.actions.handleLogin({ preventDefault: vi.fn() } as any));
  expect(mocks.navigate).toHaveBeenCalledWith("/sower", { replace: false, state: { billing: "year", plan: "family" } });
});

it("restores hidden plan state after Google callback storage is consumed", async () => {
  mocks.location.pathname = "/auth/google/callback";
  mocks.search.mockReturnValue("?next=plans");
  mocks.returnState.mockReturnValue({ billing: "year", plan: "family" });
  mocks.finish.mockImplementation(async () => {
    mocks.returnState.mockReturnValue(undefined);
    return "google-token";
  });
  mocks.request.mockResolvedValue({ returnCode: 200, returnData: { token: "session" } });
  renderHook(useLoginPage);
  await waitFor(() => expect(mocks.navigate).toHaveBeenCalledWith("/sower", {
    replace: false, state: { billing: "year", plan: "family" },
  }));
});

it("does not establish a session when backend validation rejects the Google token", async () => {
  mocks.finish.mockResolvedValue("google-token");
  mocks.request.mockResolvedValue({ returnCode: 401, returnMessage: "Invalid token" });
  renderHook(useLoginPage);
  await waitFor(() => expect(mocks.toast).toHaveBeenCalled());
  expect(mocks.setUserInfo).not.toHaveBeenCalled();
  expect(mocks.navigate).not.toHaveBeenCalled();
});
