import { useEffect, useMemo, type ReactNode } from 'react';
import { Link, Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/components/languages/languageProvider';
import { SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar';
import { AppSidebar } from '@/components/AppSidebar';
import MobileBottomNav from '@/components/MobileBottomNav';
import { Bell, CreditCard, Sun, Moon } from 'lucide-react';
import { Button } from './ui/button';
import { useTheme } from '@/hooks/useTheme';
import { routes } from './Routes/routes';
import { tt } from '@/components/languages/hardcodedTranslate';
import { useSupportRealtime } from '@/features/support/contexts/SupportRealtimeContext';
import { APP_NAME } from '@/lib/branding';
import { AdminDashboardSearch } from '@/features/Admin/components/AdminDashboardSearch';
import { usePlanInvitations } from '@/features/Subscription/hooks/usePlanInvitations';

/**
 * Try to match the current pathname to a route config and return its title.
 * Handles both exact matches and parameterized routes (e.g. /journal/entry/:entryId).
 */
function matchRouteTitle(pathname: string): string | null {
  // 1. Exact match first (fast path)
  for (const config of Object.values(routes)) {
    if (config.path === pathname && config.title) {
      return config.title;
    }
  }

  // 2. Parameterized routes — match by static prefix
  for (const config of Object.values(routes)) {
    if (!config.path || !config.title) continue;
    const colonIdx = config.path.indexOf(':');
    if (colonIdx === -1) continue;
    const prefix = config.path.slice(0, colonIdx);
    if (pathname.startsWith(prefix)) {
      return config.title;
    }
  }

  return null;
}

export function AppLayout({ children }: { children?: ReactNode }) {
  const { isAuthenticated, isGuest, userInfo } = useAuth();
  const { isRtl } = useLanguage();
  const { themeMode, setThemeMode } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();
  const { userUnreadCount, adminUnreadCount } = useSupportRealtime();
  const isAdmin = userInfo?.userRole === 1;
  const planInvitations = usePlanInvitations();
  const supportUnreadCount = isAdmin ? adminUnreadCount : userUnreadCount;
  const isAdminDashboard = isAdmin &&
    (location.pathname === routes.landing.path || location.pathname === routes.adminDashboard.path);
  const isAdminUsers = location.pathname.replace(/\/$/, "") === routes.adminUsers.path;
  const planLabel = isAdmin ? tt("Subscriptions") : tt("My Plan");
  const pendingInvitations = isAdmin ? 0 : planInvitations.length;

  const pageTitle = useMemo(() => {
    if (location.pathname === routes.landing.path) {
      return userInfo?.userRole === 1 ? tt('Dashboard') : tt('My Dashboard');
    }

    // Try route-matching first
    const routeTitle = matchRouteTitle(location.pathname);
    if (routeTitle) return routeTitle;

    // Fallback to dashboard titles
    const isAdmin = userInfo?.userRole === 1;
    return isAdmin
      ? tt('Dashboard')
      : tt('My Dashboard');
  }, [location.pathname, userInfo?.userRole]);

  // ── Sync browser tab title ──
  useEffect(() => {
    document.title = pageTitle ? `${pageTitle} | ${APP_NAME}` : APP_NAME;
  }, [pageTitle]);

  if (!isAuthenticated && isGuest) {
    return <div className="h-dvh flex flex-col bg-background" dir={isRtl ? 'rtl' : 'ltr'}>
      <nav aria-label={tt('Guest navigation')} className="flex flex-wrap gap-4 p-4 border-b">
        <Link to={routes.landing.path}>{tt('Home')}</Link>
        <Link to={routes.bibleReader.path}>{tt('Bible')}</Link>
        <Link to={routes.search.path}>{tt('Search')}</Link>
        <Link to={routes.login.path} className="ms-auto">{tt('Sign In')}</Link>
      </nav>
      <main data-scroll-root className="flex-1 min-h-0 overflow-auto">{children ?? <Outlet />}</main>
    </div>;
  }
  if (!isAuthenticated) {
    return <Navigate to={routes.landing.path} replace />;
  }

  return (
    <SidebarProvider>
      <div className="h-dvh flex w-full overflow-hidden bg-background">
        <AppSidebar />
        <main className="flex-1 min-w-0 min-h-0 flex flex-col overflow-hidden" dir={isRtl ? 'rtl' : 'ltr'}>
          <header className={`border-b border-border flex shrink-0 items-center px-2 md:px-4 lg:px-6 bg-background text-foreground sticky top-0 z-50 ${isAdminDashboard ? "h-14 md:h-12" : "h-14 md:h-16"}`}>
            <SidebarTrigger className="me-1 size-11 shrink-0 rounded-xl text-foreground hover:bg-muted hover:text-foreground md:me-4 [&_svg]:size-5" />
            {!isAdminDashboard && (
              <h1 className="min-w-0 line-clamp-2 break-words text-sm leading-tight md:text-lg font-semibold text-foreground">{pageTitle}</h1>
            )}
            <div className="ms-auto flex shrink-0 items-center md:gap-1">
              {isAdminDashboard && <AdminDashboardSearch />}
              <Button variant="ghost" size="sm" className="relative gap-2 max-md:size-11 max-md:p-0 hover:bg-muted hover:text-foreground" asChild>
                 <Link to={isAdmin ? routes.adminSubscriptions.path : routes.sower.path}
                   title={planLabel}
                   aria-label={pendingInvitations
                     ? tt("My Plan ({count} pending)").replace("{count}", String(pendingInvitations))
                     : planLabel}>
                  <CreditCard className="h-4 w-4" aria-hidden="true" />
                   <span className="hidden md:inline">{planLabel}</span>
                   {pendingInvitations > 0 && (
                    <span aria-hidden="true" className="max-md:absolute max-md:top-0 max-md:end-0 min-w-4 rounded-full bg-primary px-1 text-center text-xs text-primary-foreground">
                       {Math.min(pendingInvitations, 99)}
                    </span>
                  )}
                </Link>
              </Button>
              <button
                onClick={() => navigate(userInfo?.userRole === 1 ? routes.adminSupport.path : routes.support.path)}
                className="relative flex items-center justify-center size-11 md:size-8 rounded-lg hover:bg-muted transition-all active:scale-95"
                title={tt("Support messages")}
                aria-label={`${tt("Support messages")}: ${supportUnreadCount} ${tt("unread")}`}
              >
                <Bell className="size-4 text-foreground" />
                {supportUnreadCount > 0 && (
                  <span className="absolute -end-1 -top-1 min-w-4 h-4 px-1 rounded-full bg-destructive text-destructive-foreground text-[10px] font-bold leading-4 text-center">
                    {supportUnreadCount > 99 ? "99+" : supportUnreadCount}
                  </span>
                )}
              </button>
              <button
                onClick={() => setThemeMode(themeMode === "dark" ? "light" : "dark")}
                className="flex items-center justify-center size-11 md:size-8 rounded-lg hover:bg-muted transition-all active:scale-95"
                title={themeMode === "dark" ? tt("Switch to light mode") : tt("Switch to dark mode")}
              >
                {themeMode === "dark" ? (
                  <Sun className="size-4 text-foreground" />
                ) : (
                  <Moon className="size-4 text-foreground" />
                )}
              </button>
            </div>
          </header>
          <div data-scroll-root className={`flex-1 min-h-0 pb-[calc(4rem+env(safe-area-inset-bottom))] md:pb-0 ${isAdminUsers ? "overflow-hidden" : "overflow-auto"}`}>
            {location.pathname === routes.landing.path && pendingInvitations > 0 && (
              <aside aria-label={tt("Pending plan invitations")} className="mx-4 mt-4 rounded-xl border bg-card p-4 lg:mx-6">
                <h2 className="mb-2 font-semibold">{tt("Pending plan invitations")}</h2>
                <ul className="space-y-2">
                  {planInvitations.map(invitation => (
                    <li key={invitation.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
                      <span>{tt("Plan invitation from {name}").replace("{name}", invitation.ownerName)}</span>
                      <Link className="font-medium text-primary underline underline-offset-2"
                        to={`${routes.sower.path}?${new URLSearchParams({ invite: invitation.id })}`}>
                        {tt("View invitation")}
                      </Link>
                    </li>
                  ))}
                </ul>
              </aside>
            )}
            {children ?? <Outlet />}
          </div>
        </main>
        <MobileBottomNav />
      </div>
    </SidebarProvider>
  );
}
