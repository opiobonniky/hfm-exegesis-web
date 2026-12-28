import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  sendPostRequest: vi.fn(),
}));

vi.mock("@/services/api", () => mocks);

import {
  accountCompletionKey,
  accountDraftKey,
  accountSessionKey,
  beginVerifiedSetup,
  completeOnboarding,
  getPostAuthDestination,
  hasIncompleteOnboarding,
  loadOnboardingState,
  sanitizeOnboardingState,
  saveOnboardingState,
  syncOnboardingCompletion,
  type OnboardingAccount,
} from "./onboardingService";
import { DEFAULT_ONBOARDING_STATE, type OnboardingState } from "../types";

const accountA: OnboardingAccount = {
  id: "account-a",
  email: "ada@example.com",
  token: "token-a",
};
const accountB: OnboardingAccount = {
  id: "account-b",
  email: "grace@example.com",
  token: "token-b",
};

const startedState = (patch: Partial<OnboardingState> = {}): OnboardingState => ({
  ...DEFAULT_ONBOARDING_STATE,
  accountStarted: true,
  email: accountA.email,
  ...patch,
});

describe("onboarding storage", () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    mocks.sendPostRequest.mockReset();
  });

  it("moves old email-review drafts to the photo step", () => {
    expect(sanitizeOnboardingState({
      registrationStep: "email",
      email: "reader@example.com",
    })).toMatchObject({ registrationStep: "photo", email: "reader@example.com" });
  });

  it("sanitizes untrusted drafts and drops secrets", () => {
    const clean = sanitizeOnboardingState({
      ...startedState({
        currentScreen: "rhythm",
        registrationStep: "password",
        name: "Ada",
        customPassage: {
          bookName: "Genesis",
          chapter: 3,
          verseStart: 2,
          verseEnd: 3,
          reference: "tampered",
        },
        reminderDays: [7, 2, 2, -1, 3],
        reminderMinutes: 1500,
        completed: true,
        firstSessionId: "session-1",
      }),
      password: "never-store-me",
      confirmPassword: "never-store-me",
      code: "123456",
    });

    expect(clean.registrationStep).toBe("password");
    expect(clean.customPassage).toEqual({
      bookName: "Genesis",
      chapter: 3,
      verseStart: 2,
      verseEnd: 3,
      reference: "Genesis 3:2–3",
    });
    expect(clean.reminderDays).toEqual([2, 3]);
    expect(clean.reminderMinutes).toBe(DEFAULT_ONBOARDING_STATE.reminderMinutes);
    expect(clean).not.toHaveProperty("password");
    expect(clean).not.toHaveProperty("confirmPassword");
    expect(clean).not.toHaveProperty("code");
  });

  it("rejects invalid passages and falls back to safe defaults", () => {
    const clean = sanitizeOnboardingState({
      currentScreen: "not-a-screen",
      registrationStep: "not-a-step",
      pathway: "not-a-pathway",
      frequency: "not-a-frequency",
      depth: "not-a-depth",
      customPassage: {
        bookName: "Not a book",
        chapter: 0,
        verseStart: 4,
        verseEnd: 1,
      },
      reminderDays: "daily",
      reminderMinutes: -5,
    });

    expect(clean.currentScreen).toBe("join");
    expect(clean.registrationStep).toBeNull();
    expect(clean.pathway).toBeNull();
    expect(clean.frequency).toBe(DEFAULT_ONBOARDING_STATE.frequency);
    expect(clean.depth).toBe(DEFAULT_ONBOARDING_STATE.depth);
    expect(clean.customPassage).toBeNull();
    expect(clean.reminderDays).toBeNull();
  });

  it("keeps drafts isolated by account and migrates a matching legacy draft once", () => {
    saveOnboardingState(
      startedState({ currentScreen: "method", name: "Ada" }),
      accountA,
    );

    expect(loadOnboardingState(accountA)).toMatchObject({
      currentScreen: "method",
      name: "Ada",
      email: accountA.email,
    });
    expect(loadOnboardingState(accountB)).toEqual({
      ...DEFAULT_ONBOARDING_STATE,
      email: "",
    });

    localStorage.removeItem(accountDraftKey(accountA.id!));
    localStorage.setItem(
      "exegesis:onboarding:v1",
      JSON.stringify(startedState({ currentScreen: "pathway", name: "Ada" })),
    );
    expect(loadOnboardingState(accountA)).toMatchObject({
      currentScreen: "pathway",
      name: "Ada",
    });

    localStorage.setItem(
      "exegesis:onboarding:v1",
      JSON.stringify(
        startedState({
          currentScreen: "pathway",
          email: accountB.email,
          name: "Grace",
        }),
      ),
    );
    expect(loadOnboardingState(accountA)).toEqual({
      ...DEFAULT_ONBOARDING_STATE,
      email: "",
    });
  });

  it("records completion only after a first session exists", () => {
    const completed = completeOnboarding(
      startedState({ currentScreen: "rhythm" }),
      "session-1",
      accountA,
    );

    expect(completed).toMatchObject({
      completed: true,
      firstSessionId: "session-1",
      labDeferredUntil: null,
      registrationStep: null,
      photoType: null,
    });
    expect(loadOnboardingState(accountA).completed).toBe(true);
    expect(localStorage.getItem(accountSessionKey(accountA.id!))).toBe("session-1");
    expect(localStorage.getItem(accountCompletionKey(accountA.email!))).toBe(
      "true",
    );
  });

  it("does not block the app while Lab setup is deferred", () => {
    saveOnboardingState(
      startedState({
        currentScreen: "rhythm",
        labDeferredUntil: Date.now() + 60_000,
      }),
      accountA,
    );

    expect(hasIncompleteOnboarding(accountA)).toBe(false);
  });
});

describe("onboarding reconciliation", () => {
  beforeEach(() => {
    localStorage.clear();
    mocks.sendPostRequest.mockReset();
  });

  it.each(["read", "plan"] as const)("honors the %s choice at the next login", async readingPath => {
    completeOnboarding(startedState({ currentScreen: "method" }), null, accountA, readingPath);
    expect(hasIncompleteOnboarding(accountA)).toBe(false);
    mocks.sendPostRequest.mockResolvedValueOnce({
      returnCode: 200, returnData: { userId: accountA.id, firstSessionId: null, readingPath },
    });
    await expect(getPostAuthDestination(accountA)).resolves.toBe(readingPath === "read" ? "app" : "onboarding");
    expect(hasIncompleteOnboarding(accountA)).toBe(readingPath === "plan");
    expect(loadOnboardingState(accountA)).toMatchObject({ currentScreen: "method", completed: readingPath === "read", firstSessionId: null });
    expect(localStorage.getItem(accountSessionKey(accountB.id!))).toBeNull();
  });

  it("uses the login token and expected user id when asking for setup status", async () => {
    saveOnboardingState(startedState({ currentScreen: "rhythm" }), accountA);
    mocks.sendPostRequest.mockResolvedValueOnce({
      returnCode: 200,
      returnData: { userId: accountA.id, firstSessionId: "session-9" },
    });

    await expect(syncOnboardingCompletion(accountA)).resolves.toBe(true);

    expect(mocks.sendPostRequest).toHaveBeenCalledWith(
      "exegesis",
      "setup-status",
      { expectedUserId: accountA.id },
      {
        authorizationToken: accountA.token,
        includeLanguage: false,
        timeout: 4000,
      },
    );
    expect(loadOnboardingState(accountA)).toMatchObject({
      completed: true,
      firstSessionId: "session-9",
      registrationStep: null,
      photoType: null,
    });
    expect(localStorage.getItem(accountSessionKey(accountA.id!))).toBe(
      "session-9",
    );
  });

  it("clears stale completion when the backend reports no first session", async () => {
    completeOnboarding(
      startedState({ currentScreen: "rhythm" }),
      "stale-session",
      accountA,
    );
    expect(localStorage.getItem(accountCompletionKey(accountA.email!))).toBe(
      "true",
    );
    mocks.sendPostRequest.mockResolvedValueOnce({
      returnCode: 200,
      returnData: { userId: accountA.id, firstSessionId: null },
    });

    await expect(syncOnboardingCompletion(accountA)).resolves.toBe(false);

    expect(localStorage.getItem(accountSessionKey(accountA.id!))).toBeNull();
    expect(localStorage.getItem(accountCompletionKey(accountA.email!))).toBeNull();
    expect(loadOnboardingState(accountA)).toMatchObject({
      completed: false,
      firstSessionId: null,
      completedAt: null,
    });
  });

  it("leaves the cache intact when the server cannot be reached or names another account", async () => {
    completeOnboarding(
      startedState({ currentScreen: "rhythm" }),
      "session-1",
      accountA,
    );
    mocks.sendPostRequest.mockRejectedValueOnce(new Error("offline"));
    await expect(syncOnboardingCompletion(accountA)).resolves.toBe(true);

    mocks.sendPostRequest.mockResolvedValueOnce({
      returnCode: 200,
      returnData: { userId: accountB.id, firstSessionId: "someone-else" },
    });
    await expect(syncOnboardingCompletion(accountA)).resolves.toBe(true);

    expect(localStorage.getItem(accountSessionKey(accountA.id!))).toBe(
      "session-1",
    );
  });

  it("recovers unfinished setup on a device with no saved draft", async () => {
    mocks.sendPostRequest.mockResolvedValueOnce({
      returnCode: 200, returnData: { userId: accountA.id, firstSessionId: null },
    });
    await expect(getPostAuthDestination(accountA)).resolves.toBe("onboarding");
    expect(loadOnboardingState(accountA)).toMatchObject({ currentScreen: "method", accountStarted: true });
    expect(hasIncompleteOnboarding(accountA)).toBe(true);
  });

  it("keeps same-account setup choices through re-verification and honors remote completion", () => {
    saveOnboardingState(startedState({ currentScreen: "study" }), accountA);
    expect(beginVerifiedSetup({ ...accountA, setupCompleted: false }).currentScreen).toBe("study");
    expect(beginVerifiedSetup({ ...accountA, setupCompleted: true }).completed).toBe(true);
    expect(hasIncompleteOnboarding(accountA)).toBe(false);
  });

  it("routes a completed account to the app and an unfinished account to onboarding", async () => {
    saveOnboardingState(startedState({ currentScreen: "method" }), accountA);
    mocks.sendPostRequest.mockResolvedValueOnce({
      returnCode: 200,
      returnData: { userId: accountA.id, firstSessionId: null },
    });
    await expect(getPostAuthDestination(accountA)).resolves.toBe("onboarding");

    saveOnboardingState(
      startedState({
        currentScreen: "rhythm",
        labDeferredUntil: Date.now() + 60_000,
      }),
      accountA,
    );
    mocks.sendPostRequest.mockRejectedValueOnce(new Error("offline"));
    await expect(getPostAuthDestination(accountA)).resolves.toBe("app");
  });

  it("never reads another account's draft key", () => {
    saveOnboardingState(
      startedState({ currentScreen: "study", name: "Ada" }),
      accountA,
    );

    expect(localStorage.getItem(accountDraftKey(accountA.id!))).not.toBeNull();
    expect(localStorage.getItem(accountDraftKey(accountB.id!))).toBeNull();
    expect(loadOnboardingState(accountB)).toEqual({
      ...DEFAULT_ONBOARDING_STATE,
      email: "",
    });
  });
});
