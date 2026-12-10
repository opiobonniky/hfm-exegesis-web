import { describe, expect, it } from "vitest";
import { isAndroidBrowser, isMobileBrowser, planInviteLinks, planInvitePath, readPlanInvite } from "./planInviteLinks";

const origin = "https://app.exegesisproject.org";

describe("planInviteLinks", () => {
  it("builds the web login and app-scheme links", () => {
    const links = planInviteLinks("seat-123", origin);

    expect(links.login).toBe("/login?next=plans&invite=seat-123");
    expect(links.register).toBe("/register?invite=seat-123");
    expect(links.app).toBe("exegesis://sower?invite=seat-123");
    expect(planInvitePath("seat-123")).toBe("/sower?invite=seat-123");
    expect(readPlanInvite(new URLSearchParams({ invite: "../invalid" }))).toBeNull();
  });

  it("gives Android an intent with an absolute web fallback", () => {
    const links = planInviteLinks("seat-123", origin);

    expect(links.androidIntent).toContain("package=com.himfirstmedia.exegesis");
    expect(links.androidIntent).toContain(
      encodeURIComponent(`${origin}/login?next=plans&invite=seat-123`),
    );
  });

  it("detects mobile browsers", () => {
    expect(isMobileBrowser("Mozilla/5.0 (Linux; Android 14; Pixel 7)")).toBe(true);
    expect(isMobileBrowser("Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)")).toBe(true);
    expect(isMobileBrowser("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)")).toBe(false);
    expect(isAndroidBrowser("Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)")).toBe(false);
  });
});
