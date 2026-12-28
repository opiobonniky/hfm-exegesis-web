// src/hooks/useAppNavigation.ts
import { routes } from "@/components/Routes/routes";
import { useNavigate } from "react-router-dom";

/**
 * Custom hook for type-safe navigation using route configuration
 *
 * @example
 * const { navigateTo } = useAppNavigation();
 * navigateTo('dashboard');
 * navigateTo('editReadingPlan', { planId: '123' });
 */
export const useAppNavigation = () => {
  const navigate = useNavigate();

  const navigateTo = (
    routeKey: keyof typeof routes,
    params?: Record<string, string | number>,
    options?: { replace?: boolean; state?: any },
  ) => {
    navigate(routes[routeKey].path, params
      ? { ...options, state: { ...params, ...options?.state } }
      : options);
  };

  const goBack = () => navigate(-1);
  const goForward = () => navigate(1);

  return {
    navigateTo,
    goBack,
    goForward,
    navigate, // expose the original navigate for advanced use
  };
};

/**
 * Hook to get current route information
 */
export const useCurrentRoute = () => {
  const currentPath = window.location.pathname;

  return Object.values(routes).find(route => route.path === currentPath) ?? null;
};
