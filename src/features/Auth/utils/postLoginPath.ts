/** Where a reader lands after signing in from the plans page. */
export function postLoginPath(search: URLSearchParams): string {
  if (search.get("next") !== "plans") return "/";
  const invite = search.get("invite");
  const params = new URLSearchParams();
  if (invite) params.set("invite", invite);
  const query = params.toString().replace(/\+/g, "%20");
  return `/sower${query ? `?${query}` : ""}`;
}

/** Only validated selection fields belong in router state, never the URL. */
export function postLoginState(search: URLSearchParams, state?: unknown) {
  const selection = state && typeof state === "object" ? state as Record<string, unknown> : {};
  const billing = selection.billing ?? search.get("billing");
  const plan = selection.plan ?? search.get("plan");
  return {
    ...(billing === "month" || billing === "year" ? { billing } : {}),
    ...(typeof plan === "string" && ["individual", "family", "group"].includes(plan) ? { plan } : {}),
  };
}
