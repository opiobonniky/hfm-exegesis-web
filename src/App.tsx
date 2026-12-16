import { lazy, useEffect, useLayoutEffect, Suspense } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { BrowserRouter, Navigate, Routes, Route, useLocation } from "react-router-dom";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { LanguageProvider } from "@/components/languages/languageProvider";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { RouteSuspense } from "@/components/RouteSuspense";
import { SubscriptionExpiredHandler } from "@/components/SubscriptionExpiredHandler";
import { RouteScrollManager } from "@/components/RouteScrollManager";
import { PageSkeleton } from "@/components/ui/skeletons";
import SplashScreen from "@/components/SplashScreen";
import { AdminDashboardSkeleton } from "@/features/Admin/components/AdminDashboardSkeleton";
import { useTheme } from "@/hooks/useTheme";
import { PublicReadingPackCoordinator } from '@/components/PublicReadingPackCoordinator';
import { preloadVersion } from "@/assets/bibleVersion/json/bibleVersions";
import {
  getLayoutRoutes,
  getPublicRoutes,
  getPublicLayoutRoutes,
  routes,
} from "./components/Routes/routes";
import { SupportRealtimeProvider } from "@/features/support/contexts/SupportRealtimeContext";
import { hasIncompleteOnboarding } from "@/features/Onboarding/services/onboardingService";
import { LabSetupReminder } from "@/features/Onboarding/components/LabSetupReminder";

const AppLayout = lazy(() => import("@/components/AppLayout").then(({ AppLayout }) => ({ default: AppLayout })));
const PublicLayout = lazy(() => import("@/components/PublicLayout"));

const RouteLoader = () => {
  if (document.querySelector("#public-home-preview:not([hidden])")) return null;
  return (
    <div className="min-h-screen bg-background">
      <PageSkeleton />
    </div>
  );
};

const AuthLoader = ({ children }: { children: React.ReactNode }) => {
  const { loading } = useAuth();

  if (loading) {
    return <RouteLoader />;
  }

  return <>{children}</>;
};

const dashboardAliasPaths = [
  routes.home.path,
  routes.dashboard.path,
  routes.userDashboard.path,
];

const RoleAwareRoot = () => {
  const { isAuthenticated, userInfo } = useAuth();
  const Landing = routes.landing.component;

  useLayoutEffect(() => {
    if (isAuthenticated) document.getElementById("public-home-preview")?.remove();
  }, [isAuthenticated]);

  if (!isAuthenticated) {
    return <Landing />;
  }

  if (userInfo?.mustChangePassword) {
    return <Navigate to={routes.forceChangePassword.path} replace />;
  }

  if (
    userInfo?.userRole !== 1 &&
    hasIncompleteOnboarding({
      id: userInfo?.id,
      email: userInfo?.email,
      token: userInfo?.token,
    })
  ) {
    return <Navigate to={routes.onboarding.path} replace />;
  }

  const Dashboard =
    userInfo?.userRole === 1
      ? routes.dashboard.component
      : routes.userDashboard.component;

  return (
    <AppLayout>
      <RouteSuspense
        featureName={userInfo?.userRole === 1 ? "Dashboard" : "My Dashboard"}
        loading={userInfo?.userRole === 1 ? <AdminDashboardSkeleton /> : undefined}
      >
        <Dashboard />
      </RouteSuspense>
    </AppLayout>
  );
};

/** Initialize theme on mount — reads localStorage and applies the class */
function ThemeInitializer() {
  // Calling useTheme here applies the stored theme to <html> on first render
  useTheme();
  return null;
}

/**
 * Preload the default Bible version data (BSB) as early as possible
 * so that pages like Dashboard (verse of the day) and BibleReader
 * have the verse JSON ready before their first render, eliminating
 * the brief shimmer/loading delay.
 */
function BibleDataPreloader() {
  const { isAuthenticated, isGuest, loading } = useAuth();
  useEffect(() => {
    if (loading || (!isAuthenticated && !isGuest)) return;
    preloadVersion('BSB').catch(() => {
      // Preload failed — pages will fall back to ensureDataLoaded()
      // on their first getVerseTextAsync() call, which retries.
    });
  }, [isAuthenticated, isGuest, loading]);
  return null;
}

const AppRoutes = () => {
  const { userInfo, isGuest } = useAuth();
  const publicRoutes = getPublicRoutes().filter(
    (route) => route.path !== routes.landing.path,
  );
  const publicLayoutRoutes = getPublicLayoutRoutes();
  const layoutRoutes = getLayoutRoutes().filter(
    (route) => !dashboardAliasPaths.includes(route.path),
  );
  const notFoundRoute = routes.notFound;

  // Get protected routes that don't require layout (like dailyReading)
  const noLayoutRoutes = Object.values(routes).filter(
    (route) => route.isProtected && !route.requiresLayout,
  );

  return (
    // <SplashScreen>
      <AuthLoader>
        <Suspense fallback={<RouteLoader />}>
          <Routes key={userInfo?.token || (isGuest ? 'guest' : 'anonymous')}>
            <Route path={routes.landing.path} element={<RoleAwareRoot />} />
            <Route path="/sower/invite" element={<PlanInvitationFallback />} />
            {publicRoutes.map((route) => (
              <Route
                key={route.path}
                path={route.path}
                element={
                  <RouteSuspense featureName={route.title || "Page"}>
                    <route.component />
                  </RouteSuspense>
                }
              />
            ))}
            {/* Public routes with PublicLayout */}
            {publicLayoutRoutes.length > 0 && (
              <Route element={<PublicLayout />}>
                {publicLayoutRoutes.map((route) => (
                  <Route
                    key={route.path}
                    path={route.path}
                    element={
                      <RouteSuspense featureName={route.title || "Page"}>
                        <route.component />
                      </RouteSuspense>
                    }
                  />
                ))}
              </Route>
            )}
            <Route element={<ProtectedRoute />}>
              {dashboardAliasPaths.map((path) => (
                <Route
                  key={path}
                  path={path}
                  element={<Navigate to={routes.landing.path} replace />}
                />
              ))}
              {/* Routes that use AppLayout */}
              <Route element={<AppLayout />}>
                {layoutRoutes.map((route) => (
                  <Route
                    key={route.path}
                    path={route.path}
                    element={
                      <RouteSuspense featureName={route.title || "Page"}>
                        <route.component />
                      </RouteSuspense>
                    }
                  />
                ))}
              </Route>
              {/* Protected routes without layout */}
              {noLayoutRoutes.map((route) => (
                <Route
                  key={route.path}
                  path={route.path}
                  element={
                    <RouteSuspense featureName={route.title || "Page"}>
                      <route.component />
                    </RouteSuspense>
                  }
                />
              ))}
            </Route>
            <Route
              path={notFoundRoute.path}
              element={
                  <notFoundRoute.component />
              }
            />
          </Routes>
        </Suspense>
      </AuthLoader>
    // </SplashScreen>
  );
};

function PlanInvitationFallback() {
  const { search } = useLocation();
  return <Navigate to={`${routes.sower.path}${search}`} replace />;
}

const App = () => {
  return (
    <BrowserRouter>
      <ThemeInitializer />
      <AuthProvider>
        <BibleDataPreloader />
        <LabSetupReminder />
        <SupportRealtimeProvider>
          <LanguageProvider>
            <PublicReadingPackCoordinator />
            <TooltipProvider>
              <Toaster />
              <Sonner />
              <SubscriptionExpiredHandler />
              <RouteScrollManager />
              <AppRoutes />
            </TooltipProvider>
          </LanguageProvider>
        </SupportRealtimeProvider>
      </AuthProvider>
    </BrowserRouter>
  );
};

export default App;
