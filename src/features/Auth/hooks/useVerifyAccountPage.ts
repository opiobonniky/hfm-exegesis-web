import { useState, useCallback } from "react";
import type { FormEvent } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { beginVerifiedSetup } from "@/features/Onboarding/services/onboardingService";
import { useLanguage } from "@/components/languages/languageProvider";
import { sendPostRequest } from "@/services/api";
import { routes } from "@/components/Routes/routes";
import { tt } from '@/components/languages/hardcodedTranslate';
import { planInvitePath, readPlanInvite } from "@/features/Subscription/utils/planInviteLinks";

export function useVerifyAccountPage() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { setUserInfo } = useAuth();
  const { t, isRtl, lang, setLanguage, isLoading: langLoading } = useLanguage();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const invite = readPlanInvite(searchParams);
  const stateEmail = (location.state as { email?: unknown } | null)?.email;
  const initialEmail = searchParams.get("email") || (typeof stateEmail === "string" ? stateEmail : "");
  const [email, setEmail] = useState(initialEmail);
  const [code, setCode] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");
  const handleVerify = useCallback(async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!email.trim()) { setError("Please enter your email address"); return; }
    if (code.length !== 6) { setError("Please enter the 6-digit code"); return; }
    setError(""); setIsLoading(true);
    try {
      const res = await sendPostRequest("auth", "verify-account", { email: email.trim(), code });
      if (res?.returnCode === 200 && res.returnData?.token && res.returnData.id) {
        setSuccess(true);
        const { setupCompleted, ...info } = res.returnData;
        const admin = info.userRole === 1;
        const draft = admin ? null : beginVerifiedSetup({ ...info, setupCompleted });
        setUserInfo(info);
        toast({ title: tt("Account verified!") });
        const destination = admin ? routes.adminDashboard.path : draft?.completed || draft?.labDeferredUntil
          ? routes.userDashboard.path : routes.onboarding.path;
        navigate(invite ? planInvitePath(invite) : destination, { replace: true });
      } else {
        setError(res?.returnMessage || "Invalid code");
      }
    } catch { setError("Network error. Please try again."); }
    finally { setIsLoading(false); }
  }, [code, email, toast, setUserInfo, navigate, invite]);
  const handleResend = useCallback(async () => {
    if (!email.trim()) {
      setError("Please enter your email address");
      return;
    }
    setError("");
    setIsResending(true);
    try {
      const res = await sendPostRequest("auth", "resend-verification", { email: email.trim() });
      if (res?.returnCode === 200) toast({ title: tt("Code resent!") });
      else toast({ title: tt("Failed to resend"), variant: "destructive" });
    } catch { toast({ title: tt("Failed to resend"), variant: "destructive" }); }
    finally { setIsResending(false); }
  }, [email, toast]);
  return {
    data: { t, isRtl, lang, setLanguage, langLoading, email, emailLocked: Boolean(initialEmail), code, isLoading, isResending, success, error,
      registerPath: invite ? `${routes.register.path}?${new URLSearchParams({ invite })}` : routes.register.path },
    actions: { setEmail, setCode, handleVerify, handleResend },
  };
}
