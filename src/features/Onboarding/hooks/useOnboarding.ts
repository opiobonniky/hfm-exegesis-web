import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { routes } from "@/components/Routes/routes";
import { sendPostRequest } from "@/services/api";
import { getLabCatalog } from "@/services/exegesisApi";
import { getClientIP, getDeviceInfo } from "@/lib/utils";
import { enableWebPush } from "@/services/pushService";
import {
  ACCOUNT_STEPS,
  DEFAULT_ONBOARDING_STATE,
  ONBOARDING_SCREENS,
  type AccountStep,
  type OnboardingScreenName,
  type OnboardingState,
  type StudyDepth,
  type StudyFrequency,
  type StudyPassage,
  type StudyPathway,
} from "../types";
import { findStudy, READY_STUDIES } from "../data";
import type { ReadyStudy } from "../types";
import {
  beginVerifiedSetup,
  completeOnboarding,
  getOnboardingReminderDraft,
  hasCompletedOnboarding,
  LAB_SETUP_PAUSE_MS,
  loadOnboardingState,
  saveOnboardingReminderPreference,
  saveOnboardingState,
  syncOnboardingCompletion,
  updateOnboardingState,
  type OnboardingAccount,
} from "../services/onboardingService";
import { BOOK_NAMES } from "@/features/Lab/constants";
import { readProfilePhoto } from "@/features/Auth/registration";
import { planInvitePath, readPlanInvite } from "@/features/Subscription/utils/planInviteLinks";
import { loadProfilePhotoDraft, saveProfilePhotoDraft } from "../services/profilePhotoDraft";

const isValidPassage = (value: unknown): value is StudyPassage => {
  if (!value || typeof value !== "object") return false;
  const passage = value as Partial<StudyPassage>;
  return (
    BOOK_NAMES.includes(String(passage.bookName)) &&
    [passage.chapter, passage.verseStart, passage.verseEnd].every(
      (number) => Number.isSafeInteger(number) && Number(number) > 0,
    ) &&
    Number(passage.verseEnd) >= Number(passage.verseStart)
  );
};

const normalizeCatalogStudy = (study: Record<string, unknown>): ReadyStudy | null => {
  const passage = study.firstPassage;
  if (!isValidPassage(passage)) return null;
  const firstPassage: StudyPassage = {
    ...passage,
    reference: passage.reference || `${passage.bookName} ${passage.chapter}:${passage.verseStart}`,
  };
  const pathway = String(study.pathway || "") as StudyPathway;
  return {
    id: String(study.id || study.labStudyId || ""),
    labStudyId: study.labStudyId ? String(study.labStudyId) : undefined,
    pathway,
    title: String(study.title || firstPassage.reference),
    purpose: typeof study.purpose === "string" ? study.purpose : undefined,
    scope: typeof study.scope === "string" ? study.scope : undefined,
    firstPassage,
    sessions: Array.isArray(study.sessions)
      ? (study.sessions.filter(isValidPassage) as ReadyStudy["sessions"])
      : undefined,
    completedPositions: Array.isArray(study.completedPositions)
      ? study.completedPositions.map(Number)
      : undefined,
    inProgressPositions: Array.isArray(study.inProgressPositions)
      ? study.inProgressPositions.map(Number)
      : undefined,
  };
};

const createReaderHandle = () =>
  `reader_${Math.random().toString(36).slice(2, 12).padEnd(10, "0")}`;

const passwordError = (password: string, confirmPassword: string) => {
  if (password.length < 8) return "Use at least 8 characters.";
  if (!/[A-Z]/.test(password)) return "Add at least one uppercase letter.";
  if (!/[a-z]/.test(password)) return "Add at least one lowercase letter.";
  if (!/[0-9]/.test(password)) return "Add at least one number.";
  if (!confirmPassword) return "Re-enter your password to confirm it.";
  if (password !== confirmPassword) return "The passwords don’t match.";
  return "";
};

export function useOnboarding() {
  const navigate = useNavigate();
  const navigateRef = useRef(navigate);
  navigateRef.current = navigate;
  const [searchParams] = useSearchParams();
  const { userInfo, setUserInfo, startGuest } = useAuth();

  const account = useMemo<OnboardingAccount>(
    () => ({ id: userInfo?.id, email: userInfo?.email, token: userInfo?.token }),
    [userInfo?.id, userInfo?.email, userInfo?.token],
  );
  const accountRef = useRef(account);
  accountRef.current = account;

  const [state, setState] = useState<OnboardingState>({ ...DEFAULT_ONBOARDING_STATE });
  const [ready, setReady] = useState(false);
  const [studies, setStudies] = useState<ReadyStudy[]>(READY_STUDIES);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [checkingEmail, setCheckingEmail] = useState(false);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [code, setCode] = useState("");
  const [photo, setPhoto] = useState<string | null>(null);
  const [resendSeconds, setResendSeconds] = useState(0);
  const busyRef = useRef(false);

  useEffect(() => {
    if (!resendSeconds) return;
    const timer = window.setTimeout(() => setResendSeconds((value) => value - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [resendSeconds]);

  const freshEntry = searchParams.get("new") === "1";
  const invite = readPlanInvite(searchParams);
  const verificationEmail = searchParams.get("email")?.trim().toLowerCase() || "";
  const requestedScreen = searchParams.get("screen");

  useEffect(() => {
    let active = true;
    const owner = accountRef.current;
    const fresh = freshEntry;

    (async () => {
      if (owner.token && invite) {
        navigateRef.current(planInvitePath(invite), { replace: true });
        return;
      }
      if (owner.id && owner.token && (await syncOnboardingCompletion(owner))) {
        if (active) navigateRef.current(routes.userDashboard.path, { replace: true });
        return;
      }

      if (!active) return;
      const restored = loadOnboardingState(owner);
      let next = restored;
      if (!owner.token && (fresh || restored.currentScreen !== "join" || restored.completed)) {
        next = {
          ...DEFAULT_ONBOARDING_STATE,
          accountStarted: true,
          registrationStep: "details",
        };
      }
      if (!owner.token && verificationEmail && !fresh) {
        const matches = restored.email.toLowerCase() === verificationEmail;
        next = {
          ...next,
          currentScreen: "join",
          accountStarted: true,
          registrationStep: "verify",
          email: verificationEmail,
          verificationOnly: matches ? restored.verificationOnly : true,
          photoType: matches ? restored.photoType : null,
        };
      }
      if (
        owner.token && requestedScreen && requestedScreen !== "join" &&
        ONBOARDING_SCREENS.includes(requestedScreen as OnboardingScreenName)
      ) {
        next = { ...next, currentScreen: requestedScreen as OnboardingScreenName };
      }
      if (owner.token && next.currentScreen === "join") {
        next = {
          ...next,
          currentScreen: "method",
          registrationStep: null,
          accountStarted: true,
          email: owner.email || next.email,
          verificationOnly: false,
        };
      }
      if (next.currentScreen === "rhythm" && !next.studyId && !next.customPassage) {
        next = { ...next, currentScreen: next.pathway ? "study" : "pathway" };
      }
      if (!owner.token && next.currentScreen === "join" && !next.registrationStep) {
        next = { ...next, registrationStep: "details" };
      }
      if (!owner.token && next.registrationStep === "verify" && next.email) {
        // A deleted signup can leave a verification draft on another device.
        const result = await sendPostRequest<{ available: boolean }>(
          "auth", "check-email-availability", { email: next.email }, { timeout: 4000 },
        ).catch(() => null);
        if (!active) return;
        if (result?.returnCode === 200 && result.returnData?.available === true) {
          if (next.photoType) void saveProfilePhotoDraft(next.email, null);
          next = { ...DEFAULT_ONBOARDING_STATE, accountStarted: true, registrationStep: "details" };
        }
      }
      const savedPhoto = !owner.token && next.photoType && next.email
        ? await loadProfilePhotoDraft(next.email)
        : null;
      if (!active) return;
      if (next !== restored) saveOnboardingState(next, owner);
      if (fresh && !owner.token) {
        navigateRef.current(invite ? `/onboarding?${new URLSearchParams({ invite })}` : routes.onboarding.path, { replace: true });
      }
      setPhoto(savedPhoto);
      setState(next);
      setReady(true);
    })();

    return () => {
      active = false;
    };
  }, [account.id, account.token, freshEntry, invite, requestedScreen, verificationEmail]);

  useEffect(() => {
    if (!account.token) return;
    let active = true;
    (async () => {
      const remote = await getLabCatalog().catch(() => []);
      const normalized = remote
        .map((study) => normalizeCatalogStudy(study as unknown as Record<string, unknown>))
        .filter((study): study is ReadyStudy => Boolean(study));
      const merged = [
        ...normalized,
        ...READY_STUDIES.filter((fallback) =>
          !normalized.some((study) => study.id === fallback.id),
        ),
      ];
      if (active) setStudies(merged);
    })();
    return () => {
      active = false;
    };
  }, [account.token]);

  const update = useCallback(
    async (patch: Partial<OnboardingState>, owner = accountRef.current) => {
      const optimistic = { ...state, ...patch };
      setState(optimistic);
      try {
        const next = await updateOnboardingState(patch, owner);
        setState(next);
        return next;
      } catch {
        setError("Could not save your progress. Please try again.");
        return optimistic;
      }
    },
    [state],
  );

  const setField = useCallback(
    (patch: Partial<OnboardingState>) => {
      setError("");
      if (patch.email !== undefined && patch.email !== state.email && state.photoType) {
        void saveProfilePhotoDraft(state.email, null);
        setPhoto(null);
        patch = { ...patch, photoType: null };
      }
      void update(patch);
    },
    [state.email, state.photoType, update],
  );

  const checkAccountEmail = useCallback(async () => {
    if (busyRef.current) return;
    const email = state.email.trim().toLowerCase();
    if (!state.name.trim()) {
      setError("Enter your name.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Enter a valid email address.");
      return;
    }
    if (!state.termsAccepted) {
      setError("Please review and accept the Terms of Service and Privacy Policy.");
      return;
    }
    busyRef.current = true;
    setCheckingEmail(true);
    setError("");
    try {
      const response = await sendPostRequest<{ available: boolean; verified?: boolean }>(
        "auth",
        "check-email-availability",
        { email },
      );
      if (response.returnCode !== 200 || typeof response.returnData?.available !== "boolean") {
        throw new Error(response.returnMessage || "Could not check this email");
      }
      if (!response.returnData.available) {
        setError("An account already uses this email. Sign in or use a different email.");
        return;
      }
      await update({ accountStarted: true, registrationStep: "photo", email });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not check this email");
    } finally {
      busyRef.current = false;
      setCheckingEmail(false);
    }
  }, [state.email, state.name, state.termsAccepted, update]);

  const setRegistrationStep = useCallback(
    (registrationStep: AccountStep) => {
      setError("");
      void update({ registrationStep });
    },
    [update],
  );

  const choosePhoto = useCallback(
    async (file: File | null) => {
      if (busyRef.current) return;
      busyRef.current = true;
      setBusy(true);
      setError("");
      try {
        const dataUrl = file ? await readProfilePhoto(file) : null;
        await saveProfilePhotoDraft(state.email, dataUrl);
        setPhoto(dataUrl);
        await update({ photoType: file?.type ?? null });
      } catch (err) {
        setError(err instanceof Error ? err.message : "Could not read the image");
      } finally {
        busyRef.current = false;
        setBusy(false);
      }
    },
    [state.email, update],
  );

  const createAccount = useCallback(async () => {
    if (busyRef.current) return;
    const invalid = passwordError(password, confirmPassword);
    if (invalid) {
      setError(invalid);
      return;
    }
    const email = state.email.trim().toLowerCase();
    busyRef.current = true;
    setBusy(true);
    setError("");
    try {
      const [firstName, ...lastNames] = state.name.trim().split(/\s+/);
      const ip = await getClientIP();
      const response = await sendPostRequest("auth", "register", {
        firstName,
        lastName: lastNames.join(" "),
        email,
        username: createReaderHandle(),
        password,
        userRole: 2,
        deviceInfo: { ...getDeviceInfo(), ip },
      });
      if (response.returnCode !== 200) {
        const duplicate =
          response.returnData?.reason === "email_exists" ||
          (response.returnCode === 401 && /email already exists/i.test(response.returnMessage || ""));
        if (duplicate) {
          setPassword("");
          setConfirmPassword("");
          await update({ registrationStep: "details" });
        }
        throw new Error(response.returnMessage || "Could not create your account");
      }
      setPassword("");
      setConfirmPassword("");
      setCode("");
      setResendSeconds(30);
      await update({ accountStarted: true, registrationStep: "verify", email });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create your account");
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }, [confirmPassword, password, state.email, state.name, update]);

  const verifyEmail = useCallback(async () => {
    if (busyRef.current) return;
    if (!/^\d{6}$/.test(code)) {
      setError("Enter the six-digit verification code.");
      return;
    }
    busyRef.current = true;
    setBusy(true);
    setError("");
    try {
      const response = await sendPostRequest("auth", "verify-account", {
        email: state.email.trim().toLowerCase(),
        code,
      });
      if (response.returnCode !== 200 || !response.returnData?.token || !response.returnData.id) {
        throw new Error(response.returnMessage || "Verification failed");
      }
      const { setupCompleted, ...session } = response.returnData;
      const info = {
        ...session,
        token: String(response.returnData.token),
        email: String(response.returnData.email || state.email),
      } as Parameters<typeof setUserInfo>[0];
      setCode("");
      const { verificationOnly } = state;
      let verifiedInfo = info;
      if (photo && !state.verificationOnly) {
        try {
          const upload = await sendPostRequest<{ profilePhotoUrl: string }>(
            "auth",
            "upload-profile-photo",
            { profilePhoto: photo.replace(/^data:image\/(?:jpeg|png|webp);base64,/i, "") },
            { authorizationToken: info.token },
          );
          if (upload.returnCode === 200 && upload.returnData?.profilePhotoUrl) {
            verifiedInfo = { ...info, profilePhotoUrl: upload.returnData.profilePhotoUrl };
          }
        } catch {
          // Photo upload never rolls back a verified account.
        }
      }
      setPhoto(null);
      if (state.photoType) void saveProfilePhotoDraft(state.email, null);
      if (!verificationOnly || state.email === loadOnboardingState().email) {
        saveOnboardingState(DEFAULT_ONBOARDING_STATE);
      }
      const admin = info.userRole === 1;
      const draft = admin ? null : beginVerifiedSetup({ ...info, setupCompleted });
      setUserInfo(verifiedInfo);
      if (draft) setState(draft);
      const destination = admin ? routes.adminDashboard.path : draft?.completed || draft?.labDeferredUntil
        ? routes.userDashboard.path : routes.onboarding.path;
      navigate(invite ? planInvitePath(invite) : destination, { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Verification failed");
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }, [code, invite, navigate, photo, setUserInfo, state]);

  const resendCode = useCallback(async () => {
    if (busyRef.current || resendSeconds > 0) return;
    busyRef.current = true;
    setBusy(true);
    setError("");
    try {
      const response = await sendPostRequest("auth", "resend-verification", {
        email: state.email.trim().toLowerCase(),
      });
      if (response.returnCode !== 200 && response.returnCode !== 201) {
        throw new Error(response.returnMessage || "Could not resend the code");
      }
      setResendSeconds(30);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not resend the code");
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }, [resendSeconds, state.email]);

  const goToScreen = useCallback(
    (screen: OnboardingScreenName) => {
      setError("");
      void update({ currentScreen: screen });
    },
    [update],
  );

  const choosePathway = useCallback(
    (pathway: StudyPathway) => {
      if (state.pathway === pathway) return;
      void update({ pathway, studyId: null, customPassage: null });
    },
    [state.pathway, update],
  );

  const chooseStudy = useCallback(
    (studyId: string) => {
      void update({ studyId, customPassage: null });
    },
    [update],
  );

  const chooseCustomPassage = useCallback(
    (passage: StudyPassage) => {
      void update({ customPassage: passage, studyId: null, currentScreen: "rhythm" });
    },
    [update],
  );

  const setFrequency = useCallback(
    (frequency: StudyFrequency) => {
      const patch: Partial<OnboardingState> = {
        frequency,
        remindersSkipped: frequency === "own-schedule" ? state.remindersSkipped : false,
      };
      if (state.reminderDays == null && !state.remindersSkipped) patch.reminderDays = null;
      void update(patch);
    },
    [state.reminderDays, state.remindersSkipped, update],
  );

  const setDepth = useCallback(
    (depth: StudyDepth) => void update({ depth }),
    [update],
  );

  const setReminderDays = useCallback(
    (days: number[]) => void update({ reminderDays: days, remindersSkipped: !days.length }),
    [update],
  );

  const setReminderMinutes = useCallback(
    (minutes: number) => void update({ reminderMinutes: minutes }),
    [update],
  );

  const setRemindersSkipped = useCallback(
    (skipped: boolean) => void update({ remindersSkipped: skipped }),
    [update],
  );

  const enableReminders = useCallback(async () => {
    setNotice("");
    const result: { enabled: boolean; reason?: string } = await enableWebPush().catch(
      () => ({ enabled: false }),
    );
    setNotice(
      result.enabled
        ? "Browser notifications are enabled."
        : result.reason || "Browser notifications were not enabled. You can still study.",
    );
    return result.enabled;
  }, []);

  const deferLabSetup = useCallback(async () => {
    if (!account.id || !account.token || busyRef.current || state.currentScreen === "join" || state.completed) return;
    busyRef.current = true;
    setBusy(true);
    try {
      await update({ accountStarted: true, email: account.email, labDeferredUntil: Date.now() + LAB_SETUP_PAUSE_MS }, account);
      navigate(routes.userDashboard.path, { replace: true });
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }, [account, navigate, state.currentScreen, state.completed, update]);

  const selectedStudy = useMemo(() => {
    const study = findStudy(studies, state.studyId);
    return study?.pathway === state.pathway ? study : null;
  }, [state.pathway, state.studyId, studies]);
  const selectedPassage = state.customPassage || selectedStudy?.firstPassage || null;

  const beginFirstStudy = useCallback(async () => {
    if (!selectedPassage || busyRef.current) return;
    if (!account.token) {
      setError("Sign in to start your free study. Your choices are saved.");
      return;
    }
    busyRef.current = true;
    setBusy(true);
    setError("");
    try {
      const response = await sendPostRequest<{
        id: string;
        userId?: string;
        bookName: string;
        chapter: number;
        verseStart: number;
        verseEnd: number;
      }>("exegesis", "start", {
        bookName: selectedPassage.bookName,
        chapter: selectedPassage.chapter,
        verseStart: selectedPassage.verseStart,
        verseEnd: selectedPassage.verseEnd,
        createNew: true,
        ...(account.id ? { expectedUserId: account.id } : {}),
        ...(selectedStudy?.sessions?.length
          ? {
              labStudyId: selectedStudy.labStudyId || selectedStudy.id,
              labStudyPosition: 0,
            }
          : {}),
      }, { authorizationToken: account.token });
      const session = response.returnData;
      if (response.returnCode !== 200 || !session?.id) {
        throw new Error(response.returnMessage || "Could not start your first study");
      }
      if (account.id && session.userId && session.userId !== account.id) {
        throw new Error("The study session belongs to a different account");
      }
      const samePassage =
        session.bookName === selectedPassage.bookName &&
        Number(session.chapter) === selectedPassage.chapter &&
        Number(session.verseStart) === selectedPassage.verseStart &&
        Number(session.verseEnd ?? selectedPassage.verseEnd) === selectedPassage.verseEnd;
      if (!samePassage) throw new Error("The started passage did not match your selection");

      const reminder = getOnboardingReminderDraft(state);
      if (reminder.enabled) {
        await saveOnboardingReminderPreference(account, reminder);
      }
      completeOnboarding({ ...state, email: account.email || state.email }, session.id, account);
      const study = {
        sessionId: session.id,
        book: selectedPassage.bookName,
        chapter: String(selectedPassage.chapter),
        verseStart: String(selectedPassage.verseStart),
        verseEnd: String(selectedPassage.verseEnd),
        stage: "look",
      };
      if (accountRef.current.token === account.token) {
        navigate(routes.labFlow.path, { replace: true, state: study });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not start your first study");
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }, [account, navigate, state, selectedPassage, selectedStudy]);

  const goBack = useCallback(() => {
    setError("");
    const index = ACCOUNT_STEPS.indexOf(state.registrationStep as AccountStep);
    if (state.currentScreen === "join" && index > 0) {
      void update({ registrationStep: ACCOUNT_STEPS[index - 1] });
      return;
    }
    const screenIndex = ONBOARDING_SCREENS.indexOf(state.currentScreen);
    if (screenIndex > 1) {
      void update({ currentScreen: ONBOARDING_SCREENS[screenIndex - 1] });
      return;
    }
    navigate(-1);
  }, [navigate, state.currentScreen, state.registrationStep, update]);

  const completedFromServer = hasCompletedOnboarding(state, account);
  const stepIndex =
    state.currentScreen === "join"
      ? Math.max(0, ACCOUNT_STEPS.indexOf(state.registrationStep as AccountStep))
      : Math.max(0, ONBOARDING_SCREENS.indexOf(state.currentScreen) - 1);

  return {
    data: {
      state,
      ready,
      studies,
      selectedStudy,
      selectedPassage,
      error,
      notice,
      busy,
      checkingEmail,
      password,
      confirmPassword,
      code,
      photo,
      resendSeconds,
      stepIndex,
      accountSteps: ACCOUNT_STEPS,
      labScreens: ONBOARDING_SCREENS.slice(1),
      completedFromServer,
      isPlanInvitation: !!invite,
      isSignedIn: !!account.token,
      readerId: account.id,
    },
    actions: {
      setField,
      checkAccountEmail,
      setRegistrationStep,
      choosePhoto,
      setPassword,
      setConfirmPassword,
      createAccount,
      setCode,
      verifyEmail,
      resendCode,
      goToScreen,
      choosePathway,
      chooseStudy,
      chooseCustomPassage,
      setFrequency,
      setDepth,
      setReminderDays,
      setReminderMinutes,
      setRemindersSkipped,
      enableReminders,
      deferLabSetup,
      beginFirstStudy,
      goBack,
      signIn: () =>
        navigate(invite ? `${routes.login.path}?${new URLSearchParams({ next: "plans", invite })}` : routes.login.path, {
          state: { onboarding: true, email: state.email || account.email },
        }),
      continueAsGuest: () => {
        startGuest();
        navigate(routes.bibleReader.path);
      },
    },
  };
}

export type OnboardingPageModel = ReturnType<typeof useOnboarding>;
