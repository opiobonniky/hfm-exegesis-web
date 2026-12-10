// useLoginPage — all state, effects, and API logic for Login page
import { useState, useEffect, useCallback } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/components/languages/languageProvider";
import { sendPostRequest } from "@/services/api";
import { routes } from "@/components/Routes/routes";
import { getDeviceInfo, getClientIP } from "@/lib/utils";
import { getPostAuthDestination, loadOnboardingState } from "@/features/Onboarding/services/onboardingService";
import { postLoginPath } from "@/features/Auth/utils/postLoginPath";
import { readPlanInvite } from "@/features/Subscription/utils/planInviteLinks";
import { GoogleAuthProvider, signInWithPopup, getRedirectResult } from "firebase/auth";
import { auth, googleProvider } from "@/firebaseConfiguration/config";
import { tt } from '@/components/languages/hardcodedTranslate';

export function useLoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const search = new URLSearchParams(location.search);
  // A plan choice signs the reader in first, then continues on the protected
  // My Plan page where checkout and seat management live.
  const signedInPath = postLoginPath(search);
  const invite = search.get("next") === "plans" ? readPlanInvite(search) : null;
  const { toast } = useToast();
  const { setUserInfo, userInfo, loading: authLoading } = useAuth();
  const { t, isRtl, setLanguage, lang: currentLang, isLoading: langLoading } = useLanguage();

  const [email, setEmail] = useState(() =>
    typeof location.state?.email === "string" ? location.state.email : "",
  );
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [emailFocused, setEmailFocused] = useState(false);
  const [passwordFocused, setPasswordFocused] = useState(false);

  useEffect(() => {
    if (!authLoading && userInfo) navigate(signedInPath, { replace: true });
  }, [userInfo, authLoading, navigate, signedInPath]);

  useEffect(() => {
    document.body.style.background = "linear-gradient(135deg, #0a0a1a 0%, #1a0a2e 50%, #0a1a2e 100%)";
    return () => { document.body.style.background = ""; };
  }, []);

  // ─── Google Login ──────────────────────────────────────────────────────────
  const processGoogleResult = useCallback(async (result: any) => {
    try {
      const credential = GoogleAuthProvider.credentialFromResult(result);
      const idToken = credential?.idToken;
      if (!idToken) throw new Error(t.auth?.googleLoginFailed || "Could not get Google ID token");
      const deviceInfo = getDeviceInfo();
      const clientIP = await getClientIP();
      const responseBackend = await sendPostRequest("auth", "google-login", {
        idToken,
        deviceInfo: { ...deviceInfo, ip: clientIP },
      });
      const { returnCode, returnData, returnMessage } = responseBackend;
      if (returnCode === 200 && returnData) {
        const ui = { token: returnData.token, tokenType: returnData.tokenType, id: returnData.id, username: returnData.username, email: returnData.email, firstName: returnData.firstName, lastName: returnData.lastName, profilePhotoUrl: returnData.profilePhotoUrl, userRole: returnData.userRole, roleName: returnData.roleName };
        const destination = invite ? "app" : await getPostAuthDestination(ui);
        setUserInfo(ui);
        navigate(destination === "onboarding" ? routes.onboarding.path : signedInPath);
      } else if (returnCode === 201 && returnData?.needsRegistration) {
        navigate(routes.googleRegister.path, { state: { registrationProof: returnData.registrationProof, email: returnData.email, firstName: returnData.firstName, lastName: returnData.lastName, photoUrl: returnData.photoUrl } });
      } else {
        toast({ title: t.auth?.googleLoginFailed || "Google Login Failed", description: returnMessage || t.auth?.unableToSignInGoogle || "Unable to sign in with Google.", variant: "destructive" });
      }
    } catch (error: any) {
      toast({ title: t.auth?.googleLoginFailed || "Google Login Failed", description: error.message || t.auth?.unableToSignInGoogle || "Unable to sign in with Google.", variant: "destructive" });
    } finally { setIsGoogleLoading(false); }
  }, [setUserInfo, navigate, toast, t, signedInPath, invite]);

  useEffect(() => {
    getRedirectResult(auth).then((result) => { if (result) processGoogleResult(result); })
      .catch((error) => { toast({ title: t.auth?.googleLoginFailed || "Google Login Failed", description: error.message || t.auth?.unableToSignInGoogle || "Unable to sign in with Google.", variant: "destructive" }); });
  }, [processGoogleResult, toast, t]);

  // ─── Email/Password Login ──────────────────────────────────────────────────
  const handleLogin = useCallback(async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!email || !password) { toast({ title: tt("Please fill in all fields"), variant: "destructive" }); return; }
    setIsLoading(true);
    try {
      const deviceInfo = getDeviceInfo();
      const clientIP = await getClientIP();
      const res = await sendPostRequest("auth", "login", { username: email, password, deviceInfo: { ...deviceInfo, ip: clientIP } });
      if (res?.returnCode === 200 && res.returnData) {
        toast({ title: tt("Welcome back!") });
        // Users on the admin-issued temporary password must change it first
        if (res.returnData.mustChangePassword) {
          setUserInfo(res.returnData);
          navigate(routes.forceChangePassword.path, { replace: true });
          return;
        }
        const destination = invite ? "app" : await getPostAuthDestination(res.returnData);
        setUserInfo(res.returnData);
        navigate(
          destination === "onboarding"
            ? routes.onboarding.path
            : signedInPath,
        );
      } else if (res?.returnCode === 405 && res.returnData?.needsVerification) {
        const verificationEmail = (res.returnData.email || email).trim().toLowerCase();
        if (invite) {
          navigate(`${routes.verifyAccount.path}?${new URLSearchParams({ invite })}`, {
            state: { email: verificationEmail },
          });
          return;
        }
        const draft = loadOnboardingState();
        navigate(
          draft.email.trim().toLowerCase() === verificationEmail && draft.registrationStep === "verify"
            ? routes.onboarding.path
            : routes.verifyAccount.path,
          { state: { email: verificationEmail } },
        );
      } else {
        toast({ title: res?.returnMessage || "Login failed", variant: "destructive" });
      }
    } catch (err: any) {
      toast({ title: err?.message || "Login failed", variant: "destructive" });
    } finally { setIsLoading(false); }
  }, [email, password, toast, setUserInfo, navigate, signedInPath, invite]);

  // ─── Google Popup Login ────────────────────────────────────────────────────
  const handleGoogleLogin = useCallback(async () => {
    setIsGoogleLoading(true);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      await processGoogleResult(result);
    }
    catch (error: any) {
      setIsGoogleLoading(false);
      if (error.code !== "auth/popup-closed-by-user") {
        toast({ title: t.auth?.googleLoginFailed || "Google Login Failed", description: error.message || t.auth?.unableToSignInGoogle || "Unable to sign in with Google.", variant: "destructive" });
      }
    }
  }, [processGoogleResult, toast, t]);

  const handleEmailChange = useCallback((event: ChangeEvent<HTMLInputElement>) => {
    setEmail(event.target.value);
  }, []);
  const handlePasswordChange = useCallback((event: ChangeEvent<HTMLInputElement>) => {
    setPassword(event.target.value);
  }, []);
  const handleEmailFocus = useCallback((id: string | null) => {
    setEmailFocused(Boolean(id));
  }, []);
  const handlePasswordFocus = useCallback((id: string | null) => {
    setPasswordFocused(Boolean(id));
  }, []);
  const handleEmailBlur = useCallback(() => setEmailFocused(false), []);
  const handlePasswordBlur = useCallback(() => setPasswordFocused(false), []);
  const taglineParts = (t.auth?.experienceTheWord || "Experience the {word} like never before.").split("{word}");

  return {
    data: {
    isRtl,
    setLanguage,
    currentLang,
    langLoading,
    email,
    password,
    showPassword,
    setShowPassword,
    isLoading,
    isGoogleLoading,
    emailFocused,
    passwordFocused,
    handleLogin,
    handleGoogleLogin,
    handleEmailChange,
    handlePasswordChange,
    handleEmailFocus,
    handlePasswordFocus,
    handleEmailBlur,
    handlePasswordBlur,
    taglineStart: taglineParts[0],
    taglineEnd: taglineParts[1],
    wordLabel: t.auth?.word || "Word",
    quote: t.auth?.lampToMyFeet || "Your word is a lamp for my feet, a light on my path.",
    attribution: t.auth?.psalmReference || "Psalm 119:105",
    title: t.auth?.signIn || "Welcome Back!",
    subtitle: t.auth?.dontHaveAccount || "Sign in to continue your journey.",
    languageLabels: {
      primary: t.languageGroups?.primary,
      european: t.languageGroups?.european,
      indian: t.languageGroups?.indian,
      other: t.languageGroups?.other,
    },
    emailLabel: t.common?.email || "Email Address",
    passwordLabel: t.common?.password || "Password",
    forgotPasswordLabel: t.auth?.forgotPassword || "Forgot password?",
    signInLabel: (t.auth?.signIn || "SIGN IN").toUpperCase(),
    registerPromptLabel: t.auth?.dontHaveAccount || "Don't have an account?",
    registerLabel: t.auth?.register || "Register",
    registerPath: invite ? `${routes.register.path}?${new URLSearchParams({ invite })}` : routes.register.path,
    signInWithGoogleLabel: t.auth?.signInWithGoogle || "Continue with Google",
    termsLabel: t.auth?.agreeToTerms || "By continuing, you agree to our",
    termsLinkLabel: t.auth?.terms || "Terms of Service",
    privacyLabel: "and",
    privacyLinkLabel: t.auth?.privacyPolicy || "Privacy Policy",
    additionalNote: t.auth?.fullVersionComing || "Full version arriving with public launch.",
    },
    actions: {
      navigate, setEmail, setPassword, setShowPassword, setIsLoading, setIsGoogleLoading,
      setEmailFocused, setPasswordFocused, handleLogin, handleGoogleLogin, handleEmailChange,
      handlePasswordChange, handleEmailFocus, handlePasswordFocus, handleEmailBlur, handlePasswordBlur,
    },
  };
}
