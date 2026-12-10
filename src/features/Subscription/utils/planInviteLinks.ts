/** Links used when a plan invitation is opened from a mobile browser. */

export const GOOGLE_PLAY_URL = "https://play.google.com/store/apps/details?id=com.himfirstmedia.exegesis";
export const IOS_TESTFLIGHT_URL = "https://testflight.apple.com/join/gppwGgRF";

export function readPlanInvite(search: URLSearchParams) {
  const invite = search.get("invite");
  return invite && /^[a-z0-9-]{1,64}$/i.test(invite) ? invite : null;
}

export function planInvitePath(invite: string) {
  return `/sower?${new URLSearchParams({ invite })}`;
}

export function planInviteLinks(invite: string, origin: string) {
  const login = `/login?${new URLSearchParams({ next: "plans", invite }).toString()}`;
  const fallback = new URL(login, origin).href;
  const appPath = `sower?invite=${encodeURIComponent(invite)}`;
  return {
    login,
    register: `/register?${new URLSearchParams({ invite })}`,
    /** Custom scheme; opens the installed app directly. */
    app: `exegesis://${appPath}`,
    /**
     * Chrome opens the app when installed and otherwise follows the fallback
     * URL, so Android never leaves the reader on a dead intent:// page.
     */
    androidIntent:
      `intent://${appPath}#Intent;scheme=exegesis;` +
      `package=com.himfirstmedia.exegesis;` +
      `S.browser_fallback_url=${encodeURIComponent(fallback)};end`,
  };
}

export function isMobileBrowser(userAgent: string) {
  return /Android|iPhone|iPad|iPod/i.test(userAgent);
}

export function isAndroidBrowser(userAgent: string) {
  return /Android/i.test(userAgent);
}
