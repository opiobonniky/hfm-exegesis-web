import { getLabSetupStatus } from "@/services/exegesisApi";
import { MAX_CHAPTERS } from "@/features/Lab/constants";
import {
  ACCOUNT_STEPS,
  DEFAULT_ONBOARDING_STATE,
  FREQUENCY_LABELS,
  ONBOARDING_SCREENS,
  REMINDER_DAYS_BY_FREQUENCY,
  type AccountStep,
  type OnboardingState,
  type StudyDepth,
  type StudyFrequency,
  type StudyPathway,
  type StudyPassage,
} from "../types";

export const ONBOARDING_STORAGE_KEY = "exegesis:onboarding:v1";
export const ONBOARDING_COMPLETION_PREFIX =
  "exegesis:onboarding-completed:v1:";
export const ACCOUNT_ONBOARDING_PREFIX = "exegesis:lab-setup:v2:";
export const LAB_SETUP_PAUSE_MS = 10 * 60_000;
export const LAB_SETUP_RESUME_MS = 15_000;
export const ONBOARDING_REMINDER_PREFIX = "exegesis:lab-reminder:v1:";

export type OnboardingAccount = {
  userRole?: number;
  setupCompleted?: boolean;
  id?: string;
  email?: string;
  token?: string;
};

const PATHWAYS = new Set<StudyPathway>([
  "reading-plan",
  "book-by-book",
  "topical",
  "survey",
]);
const FREQUENCIES = new Set<StudyFrequency>(Object.keys(FREQUENCY_LABELS) as StudyFrequency[]);
const DEPTHS = new Set<StudyDepth>(["brief", "standard", "deeper"]);
const REGISTRATION_STEPS = new Set<string>(ACCOUNT_STEPS);

const asText = (value: unknown) => (typeof value === "string" ? value : "");
const asNullableText = (value: unknown) =>
  typeof value === "string" && value ? value : null;
const normalizeEmail = (email?: string) => email?.trim().toLowerCase() || "";

export const accountDraftKey = (id: string) =>
  `${ACCOUNT_ONBOARDING_PREFIX}${id}:draft`;
export const accountSessionKey = (id: string) =>
  `${ACCOUNT_ONBOARDING_PREFIX}${id}:session`;
export const accountCompletionKey = (email: string) =>
  `${ONBOARDING_COMPLETION_PREFIX}${normalizeEmail(email)}`;
export const accountReminderKey = (id: string) =>
  `${ONBOARDING_REMINDER_PREFIX}${id}`;

const readJson = <T>(key: string): T | null => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
};

const writeJson = (key: string, value: unknown) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.warn("[Onboarding] Could not save local state:", error);
  }
};

export const normalizeReminderDays = (value: unknown): number[] => {
  if (!Array.isArray(value)) return [];
  const days = value.filter(
    (day): day is number => Number.isInteger(day) && day >= 0 && day <= 6,
  );
  return Array.from(new Set(days)).sort((a, b) => a - b);
};

export const ownsOnboardingState = (state: OnboardingState, email?: string) => {
  const owner = normalizeEmail(state.email);
  return !!owner && owner === normalizeEmail(email);
};

/** Storage is untrusted: keep only fields that belong to the current contract. */
export function sanitizeOnboardingState(value: unknown): OnboardingState {
  if (!value || typeof value !== "object") return { ...DEFAULT_ONBOARDING_STATE };
  const candidate = value as Record<string, unknown>;
  const rawStep = candidate.registrationStep;
  const registrationStep = rawStep === "email"
    ? "photo"
    : REGISTRATION_STEPS.has(String(rawStep))
    ? (rawStep as AccountStep)
    : rawStep === "account" || rawStep === "security"
      ? "details"
      : null;

  const rawPassage = candidate.customPassage as Partial<StudyPassage> | null;
  const passageValues = rawPassage
    ? [
        rawPassage.bookName,
        rawPassage.chapter,
        rawPassage.verseStart,
        rawPassage.verseEnd,
      ]
    : [];
  const customPassage =
    rawPassage &&
    Object.prototype.hasOwnProperty.call(MAX_CHAPTERS, asText(rawPassage.bookName)) &&
    Number(rawPassage.chapter) <= MAX_CHAPTERS[asText(rawPassage.bookName)] &&
    passageValues.slice(1).every(
      (number) => Number.isSafeInteger(number) && Number(number) > 0,
    ) &&
    Number(rawPassage.verseEnd) >= Number(rawPassage.verseStart)
      ? {
          bookName: asText(rawPassage.bookName),
          chapter: Number(rawPassage.chapter),
          verseStart: Number(rawPassage.verseStart),
          verseEnd: Number(rawPassage.verseEnd),
          reference: `${rawPassage.bookName} ${rawPassage.chapter}:${rawPassage.verseStart}${
            Number(rawPassage.verseEnd) === Number(rawPassage.verseStart)
              ? ""
              : `–${rawPassage.verseEnd}`
          }`,
        }
      : null;

  const reminderDays = Array.isArray(candidate.reminderDays)
    ? normalizeReminderDays(candidate.reminderDays)
    : null;
  const completed = candidate.completed === true;
  const reminderMinutes =
    typeof candidate.reminderMinutes === "number" &&
    Number.isInteger(candidate.reminderMinutes) &&
    candidate.reminderMinutes >= 0 &&
    candidate.reminderMinutes < 1440
      ? candidate.reminderMinutes
      : DEFAULT_ONBOARDING_STATE.reminderMinutes;

  return {
    version: 1,
    currentScreen: ONBOARDING_SCREENS.includes(
      candidate.currentScreen as (typeof ONBOARDING_SCREENS)[number],
    )
      ? (candidate.currentScreen as OnboardingState["currentScreen"])
      : "join",
    accountStarted: candidate.accountStarted === true,
    registrationStep,
    photoType:
      typeof candidate.photoType === "string" &&
      /^image\/[a-z0-9.+-]+$/i.test(candidate.photoType)
        ? candidate.photoType
        : null,
    verificationOnly: candidate.verificationOnly === true,
    name: asText(candidate.name),
    email: asText(candidate.email),
    termsAccepted: candidate.termsAccepted === true,
    pathway: PATHWAYS.has(candidate.pathway as StudyPathway)
      ? (candidate.pathway as StudyPathway)
      : null,
    studyId: asNullableText(candidate.studyId),
    customPassage,
    frequency: FREQUENCIES.has(candidate.frequency as StudyFrequency)
      ? (candidate.frequency as StudyFrequency)
      : "three-days",
    depth: DEPTHS.has(candidate.depth as StudyDepth)
      ? (candidate.depth as StudyDepth)
      : "standard",
    remindersSkipped:
      (typeof candidate.remindersSkipped === "boolean"
        ? candidate.remindersSkipped
        : DEFAULT_ONBOARDING_STATE.remindersSkipped) ||
      reminderDays?.length === 0,
    reminderDays,
    reminderMinutes,
    labDeferredUntil:
      !completed &&
      typeof candidate.labDeferredUntil === "number" &&
      Number.isSafeInteger(candidate.labDeferredUntil) &&
      candidate.labDeferredUntil > 0
        ? candidate.labDeferredUntil
        : null,
    completed,
    firstSessionId: asNullableText(candidate.firstSessionId),
    completedAt: asNullableText(candidate.completedAt),
  };
}

export function loadOnboardingState(
  account?: OnboardingAccount | null,
): OnboardingState {
  try {
    if (account?.id && account.token) {
      const draft = readJson<unknown>(accountDraftKey(account.id));
      if (draft) {
        return {
          ...sanitizeOnboardingState(draft),
          email: account.email || "",
        };
      }
    }
    const legacy = readJson<unknown>(ONBOARDING_STORAGE_KEY);
    const state = legacy
      ? sanitizeOnboardingState(legacy)
      : { ...DEFAULT_ONBOARDING_STATE };
    if (!account?.id || !account.token) return state;
    // Legacy drafts migrate only for the same unfinished account. Completion
    // itself is always confirmed by the backend account ID.
    return !state.completed && ownsOnboardingState(state, account.email)
      ? state
      : { ...DEFAULT_ONBOARDING_STATE };
  } catch {
    return { ...DEFAULT_ONBOARDING_STATE };
  }
}

export function saveOnboardingState(
  state: OnboardingState,
  account?: OnboardingAccount | null,
) {
  const key =
    account?.id && account.token
      ? accountDraftKey(account.id)
      : ONBOARDING_STORAGE_KEY;
  writeJson(key, sanitizeOnboardingState(state));
  if (state.completed) {
    const owner = normalizeEmail(state.email);
    if (owner) {
      try {
        localStorage.setItem(accountCompletionKey(owner), "true");
      } catch {
        /* ignore storage failure */
      }
    }
  }
}

// Independent reading completes onboarding without a Lab session. Only a
// plan-only visit expires at the next sign-in.
const READ_RECEIPT = "reading:read";
const readingVisitKey = (id: string) => `${accountDraftKey(id)}:reading-visit`;
function endReadingVisit(id: string) {
  try { sessionStorage.removeItem(readingVisitKey(id)); } catch { /* unavailable */ }
}

/** Start a new account's Lab draft without inheriting an old email owner's choices. */
export function beginVerifiedSetup(account: OnboardingAccount) {
  if (account.id) endReadingVisit(account.id);
  const saved = account.id && account.token ? readJson<unknown>(accountDraftKey(account.id)) : null;
  const previous = saved ? sanitizeOnboardingState(saved) : null;
  const resume = previous && !previous.completed && previous.currentScreen !== "join" ? previous : null;
  const draft: OnboardingState = {
    ...(resume ?? DEFAULT_ONBOARDING_STATE),
    currentScreen: resume?.currentScreen ?? "method",
    registrationStep: null,
    verificationOnly: false,
    photoType: null,
    accountStarted: true,
    email: account.email || "",
  };
  if (account.id && account.setupCompleted !== undefined) {
    try {
      if (account.setupCompleted) localStorage.setItem(accountSessionKey(account.id), "verified");
      else localStorage.removeItem(accountSessionKey(account.id));
    } catch { /* Storage unavailable. */ }
    if (account.setupCompleted) {
      draft.completed = true;
      draft.completedAt = new Date().toISOString();
      draft.labDeferredUntil = null;
    }
  }
  saveOnboardingState(draft, account);
  return draft;
}

export function hasCompletedOnboarding(
  state: OnboardingState,
  account?: OnboardingAccount | null,
) {
  if (account?.id && account.token) {
    try {
      const receipt = localStorage.getItem(accountSessionKey(account.id));
      if (receipt && (receipt === READ_RECEIPT || !receipt.startsWith("reading:"))) return true;
    } catch {
      /* ignore */
    }
    // Email can be reused after deletion. Only this ID's records count.
    const saved = readJson<OnboardingState>(accountDraftKey(account.id));
    return state.completed && !!state.firstSessionId && saved?.completed === true && saved.firstSessionId === state.firstSessionId;
  }
  if (state.completed && ownsOnboardingState(state, account?.email)) return true;
  const owner = normalizeEmail(account?.email);
  if (!owner) return false;
  try {
    return localStorage.getItem(accountCompletionKey(owner)) === "true";
  } catch {
    return false;
  }
}

/**
 * Refresh at sign-in/app bootstrap. A timeout, older server, or account switch
 * leaves the local cache intact instead of reopening completed onboarding.
 */
export async function syncOnboardingCompletion(
  account: OnboardingAccount,
): Promise<boolean> {
  if (!account.id || !account.token) return false;
  const before = loadOnboardingState(account);
  try {
    const status = await getLabSetupStatus(account.id, account.token);
    if (status) {
      const state = loadOnboardingState(account);
      const sessionKey = accountSessionKey(account.id);
      if (typeof status.firstSessionId === "string" && status.firstSessionId) {
        try {
          localStorage.setItem(sessionKey, status.firstSessionId);
        } catch {
          /* ignore */
        }
        saveOnboardingState(
          {
            ...state,
            completed: true,
            firstSessionId: status.firstSessionId,
            completedAt: state.completedAt || new Date().toISOString(),
            labDeferredUntil: null,
            registrationStep: null,
            photoType: null,
          },
          account,
        );
        return true;
      }
      if (status.firstSessionId === null) {
        // A start request may have finished while this status request was in flight.
        if (state.completed && !before.completed) return true;
        if (state.firstSessionId && state.firstSessionId !== before.firstSessionId) return true;
        if (status.readingPath === "read") {
          completeOnboarding(state, null, account, "read");
          return true;
        }
        // Neither a Lab session nor a finished independent-reading choice.
        const owner = normalizeEmail(account.email || state.email);
        try {
          localStorage.removeItem(sessionKey);
          if (owner) localStorage.removeItem(accountCompletionKey(owner));
        } catch {
          /* ignore */
        }
        if (state.completed || !state.accountStarted || state.currentScreen === "join") {
          beginVerifiedSetup({ ...account, setupCompleted: false });
        }
        return false;
      }
    }
  } catch {
    // Preserve the existing cache when the server is unavailable.
  }
  return hasCompletedOnboarding(loadOnboardingState(account), account);
}

export function shouldResumeOnboarding(
  state: OnboardingState,
  account?: OnboardingAccount | null,
) {
  if (account?.token) {
    return (
      state.accountStarted &&
      !state.completed &&
      state.currentScreen !== "join" &&
      ownsOnboardingState(state, account.email)
    );
  }
  if (!state.accountStarted || state.completed) return false;
  if (!account) {
    return state.currentScreen === "join" && !!state.registrationStep;
  }
  if (!state.email) return true;
  if (normalizeEmail(state.email) !== normalizeEmail(account.email)) return false;
  if (state.verificationOnly) return true;
  return state.currentScreen !== "join" || state.registrationStep === "verify";
}

export function shouldResumeOnboardingAtLaunch(
  state: OnboardingState,
  account?: OnboardingAccount | null,
) {
  // A deferred draft waits for the in-app reminder, even if the pause expired
  // while the browser was closed.
  if (account?.token && state.currentScreen !== "join" && state.labDeferredUntil != null) {
    return false;
  }
  return shouldResumeOnboarding(state, account);
}

/** Sign-in destination: resume an unfinished Lab draft, otherwise the app. */
export async function getPostAuthDestination(
  account: OnboardingAccount,
): Promise<"onboarding" | "app"> {
  if (account.userRole === 1) return "app";
  if (account.id) {
    endReadingVisit(account.id);
    const cached = loadOnboardingState(account);
    if (cached.completed && !cached.firstSessionId && !hasCompletedOnboarding(cached, account)) {
      beginVerifiedSetup({ ...account, setupCompleted: false });
    }
  }
  if (await syncOnboardingCompletion(account)) return "app";
  const state = loadOnboardingState(account);
  // A deferred draft waits for the in-app reminder instead of blocking entry.
  if (state.labDeferredUntil != null) return "app";
  return state.accountStarted && !state.completed ? "onboarding" : "app";
}

export function hasIncompleteOnboarding(account?: OnboardingAccount | null) {
  if (!account?.id || !account.token) return false;
  try { if (sessionStorage.getItem(readingVisitKey(account.id))) return false; } catch { /* unavailable */ }
  if (hasCompletedOnboarding(loadOnboardingState(account), account)) return false;
  const state = loadOnboardingState(account);
  // A deferred draft waits for the in-app reminder instead of blocking the app.
  return state.accountStarted && !state.completed && state.labDeferredUntil == null;
}

let updateQueue: Promise<unknown> = Promise.resolve();

/** Merge updates in order so a quick choice cannot overwrite a later one. */
export function updateOnboardingState(
  patch: Partial<OnboardingState>,
  account?: OnboardingAccount | null,
): Promise<OnboardingState> {
  const update = updateQueue.then(() => {
    const next = sanitizeOnboardingState({ ...loadOnboardingState(account), ...patch });
    saveOnboardingState(next, account);
    return next;
  });
  updateQueue = update.catch(() => undefined);
  return update;
}

export function completeOnboarding(
  state: OnboardingState,
  sessionId: string | null,
  account?: OnboardingAccount | null,
  readingPath?: "read" | "plan",
): OnboardingState {
  if (readingPath === "plan" && !sessionId && account?.id && account.token) {
    const pending = { ...DEFAULT_ONBOARDING_STATE, currentScreen: "method" as const,
      email: account.email || "", accountStarted: true };
    saveOnboardingState(pending, account);
    try {
      localStorage.removeItem(accountSessionKey(account.id));
      sessionStorage.setItem(readingVisitKey(account.id), readingPath);
    } catch { /* Storage unavailable. */ }
    return pending;
  }
  const completed: OnboardingState = {
    ...state,
    completed: true,
    labDeferredUntil: null,
    registrationStep: null,
    photoType: null,
    verificationOnly: false,
    firstSessionId: sessionId,
    completedAt: new Date().toISOString(),
  };
  saveOnboardingState(completed, account);
  if (account?.id && account.token) {
    try {
      if (sessionId) localStorage.setItem(accountSessionKey(account.id), sessionId);
      else if (readingPath === "read") localStorage.setItem(accountSessionKey(account.id), READ_RECEIPT);
    } catch {
      /* ignore */
    }
  }
  return completed;
}

export function getReminderDays(settings: {
  days?: number[] | null;
  frequency: StudyFrequency;
}) {
  return settings.days == null
    ? [...REMINDER_DAYS_BY_FREQUENCY[settings.frequency]]
    : normalizeReminderDays(settings.days);
}

export function getOnboardingReminderDraft(state: OnboardingState) {
  const days = getReminderDays({ days: state.reminderDays, frequency: state.frequency });
  return {
    enabled: !state.remindersSkipped && days.length > 0,
    days,
    minutes: state.reminderMinutes,
  };
}

export async function saveOnboardingReminderPreference(
  account: OnboardingAccount,
  draft: { days: number[]; minutes: number },
) {
  if (!account.id) return false;
  try {
    localStorage.setItem(
      accountReminderKey(account.id),
      JSON.stringify({
        days: normalizeReminderDays(draft.days),
        minutes: draft.minutes,
        savedAt: new Date().toISOString(),
      }),
    );
    return true;
  } catch {
    return false;
  }
}
