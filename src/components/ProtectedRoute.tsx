import { Navigate, Outlet, useLocation, matchPath } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { routes } from "./Routes/routes";
import { hasIncompleteOnboarding } from "@/features/Onboarding/services/onboardingService";
import { isSupportNotificationPath, PENDING_SUPPORT_LINK } from '@/services/notificationRouting';
import { readPlanInvite } from "@/features/Subscription/utils/planInviteLinks";

export function ProtectedRoute() {
  const { isAuthenticated, isGuest, loading, userInfo } = useAuth();
  const location = useLocation();
  const config = Object.values(routes).find(route => route.path !== '*' && matchPath(route.path, location.pathname));

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-accordion-down rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    if (location.pathname === routes.sower.path) {
      return <Navigate to={`${routes.publicPlans.path}${location.search}${location.hash}`} replace />;
    }
    if (isGuest && config?.allowGuest && !config.adminOnly) return <Outlet />;
    const target = `${location.pathname}${location.search}`;
    if (isSupportNotificationPath(target)) sessionStorage.setItem(PENDING_SUPPORT_LINK, target);
    return <Navigate to={routes.login.path} replace />;
  }

  // Interlock: users on a temporary (admin-issued) password must change it
  // before they can reach any other protected page.
  const isForceChangePage = location.pathname === routes.forceChangePassword.path;
  if (userInfo?.mustChangePassword && !isForceChangePage) {
    return <Navigate to={routes.forceChangePassword.path} replace />;
  }

  const isAdmin = userInfo?.userRole === 1;
  const isAdminOnlyRoute = config?.adminOnly;
  const isPlanInvitation = location.pathname === routes.sower.path &&
    !!readPlanInvite(new URLSearchParams(location.search));

  if (
    !isAdmin && !isForceChangePage && !isPlanInvitation &&
    hasIncompleteOnboarding({
      id: userInfo?.id,
      email: userInfo?.email,
      token: userInfo?.token,
    })
  ) {
    return <Navigate to={routes.onboarding.path} replace />;
  }

  if (isAdminOnlyRoute && !isAdmin) {
    return <Navigate to={routes.landing.path} replace />;
  }

  return <Outlet />;
}
