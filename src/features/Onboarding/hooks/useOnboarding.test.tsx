import type { PropsWithChildren } from "react";
import { act, renderHook, waitFor } from "@testing-library/react";
import { MemoryRouter, useLocation } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useOnboarding } from "./useOnboarding";
import {
  accountSessionKey,
  saveOnboardingState,
} from "../services/onboardingService";
import { DEFAULT_ONBOARDING_STATE } from "../types";

const mocks = vi.hoisted(() => ({
  sendPostRequest: vi.fn(),
  getLabCatalog: vi.fn(),
  startSession: vi.fn(),
  enableWebPush: vi.fn(),
  readProfilePhoto: vi.fn(),
  setUserInfo: vi.fn(),
  startGuest: vi.fn(),
}));

vi.mock("@/services/api", () => ({ sendPostRequest: mocks.sendPostRequest }));
vi.mock("@/services/exegesisApi", async (importOriginal) => ({
  ...await importOriginal<typeof import("@/services/exegesisApi")>(),
  getLabCatalog: mocks.getLabCatalog,
  startSession: mocks.startSession,
}));
vi.mock("@/services/pushService", () => ({
  enableWebPush: mocks.enableWebPush,
}));
vi.mock("@/features/Auth/registration", () => ({
  readProfilePhoto: mocks.readProfilePhoto,
}));
vi.mock("@/contexts/AuthContext", () => ({
  useAuth: () => ({
    userInfo: {
      id: "account-a",
      email: "ada@example.com",
      token: "token-a",
    },
    setUserInfo: mocks.setUserInfo,
    startGuest: mocks.startGuest,
  }),
}));

let location = "";

function OnboardingRoute({ children }: PropsWithChildren) {
  const current = useLocation();
  location = `${current.pathname}${current.search}`;
  // Mirror the real router: leaving /onboarding unmounts the page and stops
  // its reconciliation effects.
  return current.pathname === "/onboarding" ? <>{children}</> : <div>next</div>;
}

const wrapper = ({ children }: PropsWithChildren) => (
  <MemoryRouter initialEntries={["/onboarding"]}>
    <OnboardingRoute>{children}</OnboardingRoute>
  </MemoryRouter>
);

const seededDraft = () =>
  saveOnboardingState(
    {
      ...DEFAULT_ONBOARDING_STATE,
      accountStarted: true,
      currentScreen: "rhythm",
      pathway: "book-by-book",
      studyId: "book-john",
      email: "ada@example.com",
      remindersSkipped: true,
    },
    { id: "account-a", email: "ada@example.com", token: "token-a" },
  );

const setupStatus = () => ({
  returnCode: 200,
  returnData: { userId: "account-a", firstSessionId: null },
});

describe("useOnboarding first study", () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    location = "";
    mocks.sendPostRequest.mockReset();
    mocks.getLabCatalog.mockReset();
    mocks.enableWebPush.mockReset();
    mocks.readProfilePhoto.mockReset();
    mocks.setUserInfo.mockReset();
    mocks.startGuest.mockReset();
    mocks.getLabCatalog.mockResolvedValue([]);
    mocks.sendPostRequest.mockImplementation(
      (module: string, action: string) => {
        if (module === "exegesis" && action === "setup-status") {
          return Promise.resolve(setupStatus());
        }
        return Promise.resolve({ returnCode: 200, returnData: null });
      },
    );
  });

  it("starts the chosen passage and routes straight to its Look stage", async () => {
    seededDraft();
    mocks.sendPostRequest.mockImplementation(
      (module: string, action: string) => {
        if (module === "exegesis" && action === "setup-status") {
          return Promise.resolve(setupStatus());
        }
        if (module === "exegesis" && action === "start") {
          return Promise.resolve({
            returnCode: 200,
            returnData: {
              id: "session-1",
              userId: "account-a",
              bookName: "John",
              chapter: 1,
              verseStart: 1,
              verseEnd: 18,
            },
          });
        }
        return Promise.resolve({ returnCode: 200, returnData: null });
      },
    );

    const { result } = renderHook(() => useOnboarding(), { wrapper });
    await waitFor(() => expect(result.current.data.ready).toBe(true));
    await waitFor(() =>
      expect(result.current.data.selectedPassage?.reference).toBe("John 1:1–18"),
    );

    await act(async () => {
      await result.current.actions.beginFirstStudy();
    });

    expect(mocks.sendPostRequest).toHaveBeenCalledWith(
      "exegesis",
      "start",
      expect.objectContaining({
        bookName: "John",
        chapter: 1,
        verseStart: 1,
        verseEnd: 18,
        createNew: true,
        expectedUserId: "account-a",
      }),
      { authorizationToken: "token-a" },
    );
    expect(localStorage.getItem(accountSessionKey("account-a"))).toBe(
      "session-1",
    );
    expect(location).toContain("/bible-study?");
    expect(location).toContain("sessionId=session-1");
    expect(location).toContain("stage=look");
  });

  it("refuses a session that belongs to another account", async () => {
    seededDraft();
    mocks.sendPostRequest.mockImplementation(
      (module: string, action: string) => {
        if (module === "exegesis" && action === "setup-status") {
          return Promise.resolve(setupStatus());
        }
        if (module === "exegesis" && action === "start") {
          return Promise.resolve({
            returnCode: 200,
            returnData: {
              id: "someone-elses-session",
              userId: "account-b",
              bookName: "John",
              chapter: 1,
              verseStart: 1,
              verseEnd: 18,
            },
          });
        }
        return Promise.resolve({ returnCode: 200, returnData: null });
      },
    );

    const { result } = renderHook(() => useOnboarding(), { wrapper });
    await waitFor(() => expect(result.current.data.ready).toBe(true));

    await act(async () => {
      await result.current.actions.beginFirstStudy();
    });

    expect(result.current.data.error).toContain("different account");
    expect(localStorage.getItem(accountSessionKey("account-a"))).toBeNull();
    expect(location).toBe("/onboarding");
  });
});
