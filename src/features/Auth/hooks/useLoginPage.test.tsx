import { act, cleanup, renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { useLoginPage } from "./useLoginPage";

const mocks = vi.hoisted(() => ({
  navigate: vi.fn(), toast: vi.fn(), setUserInfo: vi.fn(),
  create: vi.fn(), finish: vi.fn(), request: vi.fn(), search: vi.fn(),
}));
const translations = {};
vi.mock("react-router-dom", () => ({
  useNavigate: () => mocks.navigate,
  useLocation: () => ({ search: "", state: null }),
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
}));
vi.mock("@/lib/utils", () => ({
  getDeviceInfo: () => ({}), getClientIP: async () => "127.0.0.1",
}));
vi.mock("@/features/Onboarding/services/onboardingService", () => ({
  getPostAuthDestination: async () => "app", loadOnboardingState: vi.fn(),
}));

beforeEach(() => {
  vi.clearAllMocks();
  sessionStorage.clear();
  mocks.search.mockReturnValue("");
  mocks.finish.mockResolvedValue(null);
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
  mocks.search.mockReturnValue("?next=plans");
  mocks.finish.mockImplementation(async () => {
    mocks.search.mockReturnValue("");
    return "google-token";
  });
  mocks.request.mockResolvedValue({ returnCode: 200, returnData: { token: "session" } });
  renderHook(useLoginPage);
  await waitFor(() => expect(mocks.navigate).toHaveBeenCalledWith("/sower"));
});

it("does not establish a session when backend validation rejects the Google token", async () => {
  mocks.finish.mockResolvedValue("google-token");
  mocks.request.mockResolvedValue({ returnCode: 401, returnMessage: "Invalid token" });
  renderHook(useLoginPage);
  await waitFor(() => expect(mocks.toast).toHaveBeenCalled());
  expect(mocks.setUserInfo).not.toHaveBeenCalled();
  expect(mocks.navigate).not.toHaveBeenCalled();
});
