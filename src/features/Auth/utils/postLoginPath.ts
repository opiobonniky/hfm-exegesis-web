/** Where a reader lands after signing in from the plans page. */
export function postLoginPath(search: URLSearchParams): string {
  if (search.get("next") !== "plans") return "/";
  const invite = search.get("invite");
  return `/sower${invite ? `?invite=${encodeURIComponent(invite)}` : ""}`;
}
