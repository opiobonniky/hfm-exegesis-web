// src/contexts/AuthContext.tsx

import React, { useEffect, useState, useCallback, useMemo, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { signOut } from "firebase/auth";
import { toast } from "@/hooks/use-toast";
import { auth } from "@/firebaseConfiguration/config";
import { sendPostRequest, USE_WEB_SESSION } from "@/services/api";
import { APP_NAME } from "@/lib/branding";
import {
  disableWebPush,
  syncPushTokenIfPermitted,
  onForegroundMessage,
  showLocalNotification,
  getPushPermission,
} from "@/services/pushService";
import { isSupportNotificationPath, PENDING_SUPPORT_LINK } from '@/services/notificationRouting';
import { routes } from "@/components/Routes/routes";
import { clearLegacyPrivateCaches } from '@/services/privateCache';
import { GUEST_SESSION_KEY, hasGuestSession } from '@/services/guestSession';
import { hasIncompleteOnboarding, syncOnboardingCompletion } from '@/features/Onboarding/services/onboardingService';
import { AuthContext, type UserInfo } from './authContextStore';
export { AuthContext, useAuth } from './authContextStore';
export type { UserInfo } from './authContextStore';

const USER_KEY = "user_data";
const TOKEN_KEY = "auth_token";
const SUBSCRIPTION_KEY = "subscription_data";
const currentTier = (tier?: string) => /^(legacy|covenant)_sower(?:_monthly)?$/.test(tier ?? "")
  ? "free" : tier || "free";
const storedAccount = () => {
  try {
    const user = JSON.parse(localStorage.getItem(USER_KEY) || 'null');
    return String(user?.id || user?.username || user?.email || '');
  } catch { return ''; }
};

// Session restoration only reads local storage. Resolve it before routing so
// returning visitors don't mount the anonymous page and then replace it.
function readSession(): UserInfo | null {
  try {
    const token = localStorage.getItem(TOKEN_KEY);
    const user = localStorage.getItem(USER_KEY);
    if (!token || !user || (USE_WEB_SESSION && !token.startsWith("web."))) return null;
    const parsed = JSON.parse(user);
    return parsed && typeof parsed === "object" ? { ...parsed, token } : null;
  } catch {
    return null;
  }
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [userInfo, setUserInfoState] = useState<UserInfo | null>(readSession);
  const [isGuest, setIsGuest] = useState(hasGuestSession);
  const [subscriptionTier, setSubscriptionTier] = useState<string>("free");
  const [accessExpiresAt, setAccessExpiresAt] = useState<string | null>(null);
  const logoutInProgress = useRef(false);

  const navigate = useNavigate(); // ← add this back
  // ── Fetch subscription status from backend ──
  const [subscriptionLoading, setSubscriptionLoading] = useState(false);
  const fetchSubscriptionStatus = useCallback(async (silent = false) => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) return;
    try {
      if (!silent) setSubscriptionLoading(true);
      const res = await sendPostRequest("subscriptions", "status", {});
      if (localStorage.getItem(TOKEN_KEY) !== token) return;
      if (res.returnCode === 200 && res.returnData) {
        const tier = currentTier(res.returnData.subscriptionTier);
        const expires = tier === "free" ? null : res.returnData.accessExpiresAt || null;
        setSubscriptionTier(tier);
        setAccessExpiresAt(expires);
        // Persist to localStorage
        localStorage.setItem(SUBSCRIPTION_KEY, JSON.stringify({ tier, expires, owner: storedAccount() }));
      }
    } catch {
      // Non-critical — fall back to cached or default
    } finally {
      if (!silent) setSubscriptionLoading(false);
    }
  }, []);

  // ── Load auth + subscription data on mount ──
  useEffect(() => {
    try {
      if (!userInfo && localStorage.getItem(TOKEN_KEY) && !readSession()) {
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(USER_KEY);
      }
    } catch { /* Storage may be disabled. */ }
    void clearLegacyPrivateCaches();
  }, []);

  // ── Surface focused-tab push payloads as notifications ──
  // FCM onMessage only fires while a tab is focused, so the service worker
  // never runs its own notification handler. We render it ourselves.
  useEffect(() => {
    if (!userInfo?.token) return;
    const unsubscribe = onForegroundMessage(payload => {
      const { notification, data } = payload;
      const title = notification?.title || String(data?.notificationTitle || APP_NAME);
      const body = notification?.body || String(data?.notificationBody || data?.body || '');
      void showLocalNotification(title, body, data).catch(error => console.warn('[push] Foreground display failed:', error));
    });
    return () => unsubscribe();
  }, [userInfo?.token]);

  // Reconcile Lab setup completion with the backend for this exact login.
  // A failure leaves the local completion cache untouched.
  const [setupRevision, setSetupRevision] = useState(0);
  useEffect(() => {
    if (!userInfo?.token || userInfo.userRole === 1) return;
    let active = true;
    const before = hasIncompleteOnboarding(userInfo);
    void syncOnboardingCompletion(userInfo).then(() => {
      // Same-tab localStorage writes don't trigger storage events. Re-evaluate
      // the route guards when a restored session had no setup draft.
      if (active && before !== hasIncompleteOnboarding(userInfo)) setSetupRevision(n => n + 1);
    });
    return () => { active = false; };
  }, [userInfo?.id, userInfo?.token, userInfo?.email, userInfo?.userRole]);

  useEffect(() => {
    if (!userInfo?.token) return;
    const retry = () => { void syncPushTokenIfPermitted(); };
    const visible = () => { if (document.visibilityState === 'visible') retry(); };
    retry();
    window.addEventListener('online', retry);
    document.addEventListener('visibilitychange', visible);
    return () => { window.removeEventListener('online', retry); document.removeEventListener('visibilitychange', visible); };
  }, [userInfo?.token]);

  useEffect(() => {
    if (!userInfo?.token || userInfo.mustChangePassword) return;
    const pending = sessionStorage.getItem(PENDING_SUPPORT_LINK);
    if (!pending) return;
    sessionStorage.removeItem(PENDING_SUPPORT_LINK);
    if (!isSupportNotificationPath(pending)) return;
    if (pending.startsWith('/admin/') && Number(userInfo.userRole) !== 1) return;
    navigate(pending, { replace: true });
  }, [userInfo?.token, userInfo?.mustChangePassword, userInfo?.userRole, navigate]);

  // ── Support-message notifications after a Socket.IO reminder ──
  useEffect(() => {
    const handleSupportMessage = (event: Event) => {
      if (getPushPermission() !== "granted") return;
      if (!localStorage.getItem(TOKEN_KEY)) return;
      const detail = (event as CustomEvent<{ title?: string; body?: string; data?: Record<string, unknown> }>).detail;
      void showLocalNotification(
        detail?.title || `${APP_NAME} Support replied`,
        detail?.body || "You have a new support message.",
        detail?.data,
      ).catch(error => console.warn('[push] Socket display failed:', error));
    };
    window.addEventListener("support:notify", handleSupportMessage);
    return () => window.removeEventListener("support:notify", handleSupportMessage);
  }, []);

  // Reconcile membership/plan changes broadcast by the backend to this account.
  useEffect(() => {
    const refresh = () => { void fetchSubscriptionStatus(true); };
    window.addEventListener("subscription:changed", refresh);
    const onVisible = () => {
      if (document.visibilityState === "visible") refresh();
    };
    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      window.removeEventListener("subscription:changed", refresh);
      window.removeEventListener("focus", refresh);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [fetchSubscriptionStatus]);

  // ── On mount, restore cached subscription or fetch fresh ──
  useEffect(() => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) return;

    // Try cached subscription data first (instant render)
    try {
      const cached = localStorage.getItem(SUBSCRIPTION_KEY);
      if (cached) {
        const parsed = JSON.parse(cached);
        if (parsed.owner && parsed.owner === storedAccount()) {
          const tier = currentTier(parsed.tier);
          setSubscriptionTier(tier);
          setAccessExpiresAt(tier === "free" ? null : parsed.expires || null);
        }
      }
    } catch { /* ignore */ }

    // Fetch fresh data from backend (async update)
    fetchSubscriptionStatus();
  }, [fetchSubscriptionStatus]);

  // Other tabs must not keep a previous account's mounted private pages or
  // entitlements after login/logout changes shared localStorage.
  useEffect(() => {
    const changed = (event: StorageEvent) => {
      if (event.key !== null && event.key !== TOKEN_KEY && event.key !== USER_KEY) return;
      setSubscriptionTier('free'); setAccessExpiresAt(null);
      void clearLegacyPrivateCaches();
      const session = readSession();
      setUserInfoState(session);
      if (session) void fetchSubscriptionStatus();
    };
    window.addEventListener('storage', changed);
    return () => window.removeEventListener('storage', changed);
  }, [fetchSubscriptionStatus]);

  const setUserInfo = useCallback((user: UserInfo | null) => {
    sessionStorage.removeItem(GUEST_SESSION_KEY);
    setIsGuest(false);
    void clearLegacyPrivateCaches();
    localStorage.removeItem(SUBSCRIPTION_KEY);
    setSubscriptionTier('free');
    setAccessExpiresAt(null);
    if (user) {
      const { token, ...userData } = user;
      localStorage.setItem(TOKEN_KEY, token);
      localStorage.setItem(USER_KEY, JSON.stringify(userData));
      setUserInfoState(user);
      // Fetch subscription status on login
      fetchSubscriptionStatus();
      // Re-point any existing push token at the just-logged-in user.
      // Only if permission was already granted — never prompts from here.
    } else {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
      localStorage.removeItem(SUBSCRIPTION_KEY);
      setUserInfoState(null);
      setSubscriptionTier("free");
      setAccessExpiresAt(null);
      // Best-effort: remove this device's push token from the backend so the
      // previous user stops receiving pushes on shared computers.
      void disableWebPush(false);
    }
  }, [fetchSubscriptionStatus]);

  const logout = useCallback(async ({ reloadPage = false } = {}) => {
    if (logoutInProgress.current) return;
    logoutInProgress.current = true;

    try {
      // Keep the backend token available while unregistering this device's push token.
      await Promise.allSettled([disableWebPush(false), signOut(auth)]);
      if (USE_WEB_SESSION && localStorage.getItem(TOKEN_KEY)) await sendPostRequest("auth", "logout");
    } finally {
      await clearLegacyPrivateCaches();
      sessionStorage.removeItem(GUEST_SESSION_KEY);
      setIsGuest(false);
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
      localStorage.removeItem(SUBSCRIPTION_KEY);
      setUserInfoState(null);
      setSubscriptionTier("free");
      setAccessExpiresAt(null);
      toast({
        title: "Signed out",
        description: "You have been logged out.",
      });
      logoutInProgress.current = false;
      if (reloadPage) {
        // Leave the admin dashboard document so its role-aware root cannot render the landing page.
        window.location.replace(routes.login.path);
      } else {
        navigate(routes.login.path, { replace: true });
      }
    }
  }, [navigate]);

  useEffect(() => {
    const handleSessionExpired = () => {
      void logout();
      toast({
        title: "Session Expired",
        description: "Please sign in again.",
        variant: "destructive",
      });
    };

    window.addEventListener("session-expired", handleSessionExpired);
    return () =>
      window.removeEventListener("session-expired", handleSessionExpired);
  }, [logout, toast]);

  const startGuest = useCallback(() => {
    if (localStorage.getItem(TOKEN_KEY)) {
      navigate(routes.bibleReader.path);
      return;
    }
    sessionStorage.setItem(GUEST_SESSION_KEY, '1');
    setIsGuest(true);
    navigate(routes.bibleReader.path);
  }, [navigate]);

  const value = useMemo(() => ({
    setupRevision,
    userInfo,
    setUserInfo,
    isAuthenticated: !!userInfo?.token,
    isGuest: isGuest && !userInfo?.token,
    startGuest,
    loading: false,
    authLoading: false,
    logout,
    subscriptionTier,
    accessExpiresAt,
    subscriptionLoading,
    fetchSubscriptionStatus,
  }), [
    setupRevision,
    userInfo,
    isGuest,
    startGuest,
    setUserInfo,
    logout,
    subscriptionTier,
    accessExpiresAt,
    subscriptionLoading,
    fetchSubscriptionStatus,
  ]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
