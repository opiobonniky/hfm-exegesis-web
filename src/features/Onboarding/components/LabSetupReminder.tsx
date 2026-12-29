import { useCallback, useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { tt } from "@/components/languages/hardcodedTranslate";
import { routes } from "@/components/Routes/routes";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  LAB_SETUP_PAUSE_MS, LAB_SETUP_RESUME_MS, accountDraftKey, hasCompletedOnboarding,
  loadOnboardingState, saveOnboardingState, shouldResumeOnboarding,
} from "../services/onboardingService";

// Don't navigate away from an unfinished edit, an invitation or an active study.
const excluded = new Set([
  routes.onboarding.path, routes.forceChangePassword.path, routes.studyBible.path,
  routes.labFlow.path, routes.dictionary.path, routes.labReview.path, routes.sower.path,
  routes.newJournalEntry.path, routes.journalEntry.path, routes.support.path,
  routes.extendedProfile.path, routes.deleteAccount.path,
]);

export function LabSetupReminder() {
  const { userInfo } = useAuth();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [seconds, setSeconds] = useState<number | null>(null);
  const [revision, setRevision] = useState(0);
  const { id, token, email, userRole } = userInfo ?? {};
  const account = { id, token, email };
  useEffect(() => {
    if (!id || !token) return;
    const baseKey = `${accountDraftKey(id)}:journey:alarm`;
    const checkAlarm = (key: string) => {
      try {
        const saved = localStorage.getItem(key);
        if (!saved) return;
        const alarm = JSON.parse(saved);
        const now = new Date();
        const local = new Date(+now - now.getTimezoneOffset() * 60000).toISOString();
        const date = local.slice(0, 10);
        if (date < alarm.startDate || alarm.time !== local.slice(11, 16) ||
          !alarm.days.includes(now.getDay()) || localStorage.getItem(`${key}:sent`) === date) return;
        const lab = alarm.path === "lab";
        const link = lab ? routes.studyBible.path : alarm.path === "plan" ? routes.readingPlans.path : routes.bibleReader.path;
        localStorage.setItem(`${key}:sent`, date);
        void import("@/services/pushService").then(({ showLocalNotification }) =>
          showLocalNotification(tt(lab ? "Study reminder" : "Reading reminder"), tt("Continue your Bible reading."), { link }),
        ).catch(() => {});
      } catch { /* Storage or notification access is disabled. */ }
    };
    const check = () => {
      checkAlarm(baseKey);
      checkAlarm(`${baseKey}:read`);
    };
    check();
    const timer = window.setInterval(check, 30000);
    return () => window.clearInterval(timer);
  }, [id, token]);
  const draft = loadOnboardingState(account);
  const deadline = id && token && userRole !== 1 && !excluded.has(pathname) &&
    shouldResumeOnboarding(draft, account) && !hasCompletedOnboarding(draft, account)
    ? draft.labDeferredUntil : null;

  const respond = useCallback((later: boolean) => {
    setSeconds(null);
    const owner = { id, token, email };
    const latest = loadOnboardingState(owner);
    if (!deadline || latest.labDeferredUntil !== deadline || hasCompletedOnboarding(latest, owner)) return;
    saveOnboardingState({ ...latest, labDeferredUntil: later ? Date.now() + LAB_SETUP_PAUSE_MS : null }, owner);
    if (!later) navigate(routes.onboarding.path);
  }, [deadline, id, token, email, navigate]);

  useEffect(() => {
    setSeconds(null);
    if (!deadline) return;
    let timer: number;
    const schedule = () => {
      window.clearTimeout(timer);
      setSeconds(null);
      if (document.hidden) return;
      const resumeAt = Math.max(Date.now(), deadline) + LAB_SETUP_RESUME_MS;
      const tick = () => {
        const remaining = Math.ceil((resumeAt - Date.now()) / 1000);
        if (remaining <= 0) return respond(false);
        setSeconds(remaining);
        timer = window.setTimeout(tick, 1000);
      };
      timer = window.setTimeout(tick, Math.max(0, deadline - Date.now()));
    };
    const refresh = () => setRevision(value => value + 1);
    schedule();
    document.addEventListener("visibilitychange", schedule);
    window.addEventListener("storage", refresh);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", schedule);
      window.removeEventListener("storage", refresh);
    };
  }, [deadline, respond, revision]);

  if (!deadline || seconds === null) return null;
  return <AlertDialog open onOpenChange={open => { if (!open) respond(true); }}>
    <AlertDialogContent>
      <AlertDialogHeader>
        <AlertDialogTitle>{tt("Ready to finish Lab setup?")}</AlertDialogTitle>
        <AlertDialogDescription>
          {tt("Your choices are saved. Lab setup will resume in {time}.").replace("{time}", `0:${String(seconds).padStart(2, "0")}`)}
        </AlertDialogDescription>
      </AlertDialogHeader>
      <AlertDialogFooter>
        <AlertDialogCancel>{tt("Give me 10 more minutes")}</AlertDialogCancel>
        <AlertDialogAction onClick={() => respond(false)}>{tt("Resume now")}</AlertDialogAction>
      </AlertDialogFooter>
    </AlertDialogContent>
  </AlertDialog>;
}
