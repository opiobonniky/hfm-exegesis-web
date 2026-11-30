import { useEffect, useRef } from "react";
import { matchPath, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { ToastAction } from "@/components/ui/toast";
import { tt } from "@/components/languages/hardcodedTranslate";
import { routes } from "@/components/Routes/routes";
import {
  LAB_SETUP_RESUME_MS,
  loadOnboardingState,
} from "../services/onboardingService";

/** Pages where a Lab-setup prompt would interrupt the flow it is asking for. */
const EXCLUDED_PREFIXES = [
  routes.onboarding.path,
  routes.forceChangePassword.path,
  routes.studyBible.path,
  routes.labFlow.path,
  routes.dictionary.path,
];

/**
 * A deferred Lab draft is resumed from an in-app reminder rather than by
 * blocking every protected page. Browser reminders remain opt-in separately.
 */
export function LabSetupReminder() {
  const { userInfo } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const { toast } = useToast();
  const shownRef = useRef<string | null>(null);

  useEffect(() => {
    if (!userInfo?.id || !userInfo.token) return;
    if (
      EXCLUDED_PREFIXES.some((prefix) => location.pathname.startsWith(prefix)) ||
      matchPath(routes.labReview.path, location.pathname)
    ) {
      return;
    }

    const account = {
      id: userInfo.id,
      email: userInfo.email,
      token: userInfo.token,
    };
    const state = loadOnboardingState(account);
    if (
      !state.accountStarted ||
      state.completed ||
      state.labDeferredUntil == null
    ) {
      return;
    }

    const key = `${userInfo.id}:${state.labDeferredUntil}`;
    if (shownRef.current === key) return;

    const delay =
      Math.max(0, state.labDeferredUntil - Date.now()) + LAB_SETUP_RESUME_MS;
    let dismiss: (() => void) | undefined;
    const timer = window.setTimeout(() => {
      if (loadOnboardingState(account).labDeferredUntil !== state.labDeferredUntil) return;
      shownRef.current = key;
      dismiss = toast({
        title: tt("Ready to finish Lab setup?"),
        description: tt(
          "Your choices are saved. Pick up where you left off.",
        ),
        action: (
          <ToastAction
            altText={tt("Resume Lab setup")}
            onClick={() => navigate(routes.onboarding.path)}
          >
            {tt("Resume now")}
          </ToastAction>
        ),
      }).dismiss;
    }, delay);

    return () => {
      window.clearTimeout(timer);
      dismiss?.();
    };
  }, [
    location.pathname,
    navigate,
    toast,
    userInfo?.id,
    userInfo?.email,
    userInfo?.token,
  ]);

  return null;
}
