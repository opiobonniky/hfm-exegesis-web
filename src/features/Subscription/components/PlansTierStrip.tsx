import { useLanguage } from "@/components/languages/languageProvider";
import { displayNumber } from "@/services/numberLocale/format";
import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useSubscription } from "@/hooks/useSubscription";
import { sendGetRequest, sendPostRequest } from "@/services/api";
import type { StudyPlanCatalogue } from "../types";
import { isAndroidBrowser, isMobileBrowser, planInviteLinks } from "../utils/planInviteLinks";
import { StudyPlanMembers } from "./StudyPlanMembers";

export function PlansTierStrip() {
  const { lang, tt } = useLanguage();
  const { userInfo } = useAuth();
  const { subscriptionTier, isExpired, isAdminUser, refresh } = useSubscription();
  const hasActivePlan = !!userInfo && (isAdminUser || (subscriptionTier !== "free" && !isExpired));
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [search] = useSearchParams();
  const invite = search.get("invite");
  const checkoutResult = search.get("subscription");
  const inviteLinks = invite ? planInviteLinks(invite, window.location.origin) : null;
  const mobileBrowser = isMobileBrowser(navigator.userAgent);
  const androidBrowser = isAndroidBrowser(navigator.userAgent);
  const [catalogue, setCatalogue] = useState<StudyPlanCatalogue>();
  const [counts, setCounts] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  useEffect(() => {
    let active = true;
    void sendGetRequest<StudyPlanCatalogue>("subscriptions", "study-plans").then(result => {
      if (active && result.returnCode === 200) setCatalogue(result.returnData);
    }).catch(() => {});
    return () => { active = false; };
  }, []);
  useEffect(() => {
    if (userInfo && checkoutResult === "success") void refresh();
  }, [userInfo?.id, checkoutResult, refresh]);
  const money = (amount: number) => displayNumber(amount, lang, {
    style: "currency", currency: "USD", minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
  });
  const features = tt("Bible reading, verse explanations, word studies, reading plans, devotionals, and journaling.");
  const plans = [
    {
      id: "individual", title: tt("Individual"), price: 10, members: tt("For one person"),
      description: tt("A personal study rhythm for Scripture, word studies, and journaling."),
      choose: tt("Choose Individual"),
    },
    {
      id: "family", title: tt("Family"), price: 29, members: tt("Includes up to {count} members").replace("{count}", displayNumber(5, lang)),
      extra: 4.99,
      description: tt("Study together as a family. Each member gets a private account and journal."),
      choose: tt("Choose Family"),
    },
    {
      id: "group", title: tt("Group"), price: 59, members: tt("Includes up to {count} members").replace("{count}", displayNumber(50, lang)),
      extra: 2.99,
      description: tt("Tools for a small church or Bible study group, with private member journals."),
      choose: tt("Choose Group"),
    },
  ];
  const available = (id: string, price: number, extra?: number) => catalogue?.plans.some(plan =>
    plan.id === id && plan.price === Math.round(price * 100) && plan.extraPrice === (extra === undefined ? undefined : Math.round(extra * 100)) &&
    plan.checkoutAvailable);

  const checkout = async (id: string) => {
    if (!userInfo) {
      navigate(`/login?${new URLSearchParams({ next: "plans", ...(invite ? { invite } : {}) })}`);
      return;
    }
    setBusy(id);
    setError("");
    try {
      const result = await sendPostRequest<{ url: string }>("subscriptions", "create-checkout-session", {
        tier: id, interval: "month", extraMembers: Number(counts[id] || 0),
        ...(pathname === "/sower" && { returnTo: "/sower" }),
      });
      if (result.returnCode !== 200 || !result.returnData?.url) throw new Error(result.returnMessage);
      window.location.assign(result.returnData.url);
    } catch (err) {
      setError(err instanceof Error && err.message ? err.message : tt("Could not start checkout. Please try again."));
    } finally {
      setBusy("");
    }
  };

  const planCard = (plan: (typeof plans)[number]) => {
    const current = hasActivePlan && subscriptionTier === `${plan.id}_monthly`;
    const extra = plan.extra !== undefined;
    return (
      <article key={plan.id} className={`flex flex-col gap-2 rounded-2xl border bg-card p-5 ${current ? "border-primary" : "border-border"}`}>
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-lg font-bold text-foreground">{plan.title}</h2>
          {current && (
            <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-semibold text-primary">{tt("Your plan")}</span>
          )}
        </div>
        <p className="text-2xl font-bold text-foreground">
          {money(plan.price)} <span className="text-sm font-medium text-muted-foreground">{tt("per month")}</span>
        </p>
        <p className="text-sm font-semibold text-foreground">{plan.members}</p>
        {extra && (
          <p className="text-xs text-muted-foreground">
            {tt("Additional members are {price} each per month.").replace("{price}", money(plan.extra))}
          </p>
        )}
        <p className="text-sm leading-relaxed text-muted-foreground">{plan.description}</p>
        <p className="text-xs leading-relaxed text-muted-foreground">{features}</p>
        {!hasActivePlan && extra && available(plan.id, plan.price, plan.extra) && (
          <label className="mt-1 text-sm">
            {tt("Additional members")}
            <input className="mt-1 w-full rounded-md border bg-background p-2" type="number"
              min={0} step={1} max={catalogue?.maxExtraMembers} value={counts[plan.id] ?? "0"}
              onChange={event => setCounts(previous => ({ ...previous, [plan.id]: event.target.value }))} />
            <span className="mt-1 block text-xs text-muted-foreground">
              {tt("Monthly total: {price}").replace("{price}", money(plan.price + Number(counts[plan.id] || 0) * plan.extra))}
            </span>
          </label>
        )}
        {!hasActivePlan && (
          <Button className="mt-auto w-full" disabled={!available(plan.id, plan.price, plan.extra) || !!busy ||
            !/^\d*$/.test(counts[plan.id] ?? "") || Number(counts[plan.id] || 0) > (catalogue?.maxExtraMembers ?? 0)}
            onClick={() => void checkout(plan.id)}>{plan.choose}</Button>
        )}
      </article>
    );
  };

  return (
    <section aria-label={tt("Compare Plans")} className="bg-background px-4 py-10 sm:px-6 sm:py-14">      {invite && !userInfo && (
        <div className="mx-auto mb-8 max-w-xl space-y-3 rounded-2xl border bg-card p-5 text-center">
          <h2 className="text-xl font-bold">{tt("You have a plan invitation")}</h2>
          <p>{tt("Sign in with the verified email that received this invitation.")}</p>
          <Button asChild>
            {mobileBrowser && inviteLinks ? (
              <a
                href={androidBrowser ? inviteLinks.androidIntent : inviteLinks.app}
                onClick={() => {
                  if (androidBrowser) return;
                  const cancel = () => {
                    clearTimeout(fallback);
                    document.removeEventListener("visibilitychange", cancel);
                  };
                  const fallback = window.setTimeout(() => {
                    document.removeEventListener("visibilitychange", cancel);
                    if (document.visibilityState === "visible") window.location.assign(inviteLinks.login);
                  }, 1400);
                  document.addEventListener("visibilitychange", cancel);
                }}
              >
                {tt("Sign in to accept")}
              </a>
            ) : (
              <Link to={inviteLinks?.login ?? "/plans"}>{tt("Sign in to accept")}</Link>
            )}
          </Button>
          {mobileBrowser && inviteLinks && (
            <p className="text-sm"><Link className="underline" to={inviteLinks.login}>{tt("Continue in browser")}</Link></p>
          )}
          <p className="text-sm text-muted-foreground">
            <Link className="underline" to="/register">{tt("Create an account")}</Link>
            {" · "}{tt("Reopen the invitation after verifying your email.")}
          </p>
        </div>
      )}
      {userInfo && (
        <StudyPlanMembers
          key={`${userInfo.id}:${invite ?? ""}`}
          invitationId={invite}
          catalogue={catalogue}
        />
      )}
      {isAdminUser && (
        <div className="mx-auto mb-6 max-w-3xl rounded-2xl border border-primary/20 bg-primary/5 p-4 text-center">
          <p className="font-semibold text-foreground">{tt("Admin access")}</p>
          <p className="mt-1 text-sm text-muted-foreground">
            {tt("Your administrator role already unlocks every project feature. You do not need to buy a plan.")}
          </p>
        </div>
      )}
      {!hasActivePlan && catalogue && !plans.some(plan => available(plan.id, plan.price, plan.extra)) && (
        <p className="mx-auto mb-6 max-w-5xl text-center text-sm text-muted-foreground">
          {tt("Online checkout for these plans is not available yet.")}
        </p>
      )}
      {checkoutResult === "success" && <p role="status" className="mb-6 text-center">{tt("Checkout completed. Plan access is confirmed after payment.")}</p>}
      {checkoutResult === "cancelled" && <p role="status" className="mb-6 text-center">{tt("Checkout was canceled. You can choose a plan when ready.")}</p>}
      {error && <p role="alert" className="mb-6 text-center text-destructive">{error}</p>}
      {hasActivePlan ? (
        <details className="mx-auto max-w-5xl rounded-2xl border bg-card p-4">
          <summary className="cursor-pointer text-sm font-semibold text-foreground">{tt("Compare other plans")}</summary>
          <div className="mt-4 grid gap-5 md:grid-cols-3">{plans.map(planCard)}</div>
        </details>
      ) : (
        <div className="mx-auto grid max-w-5xl gap-5 md:grid-cols-3">{plans.map(planCard)}</div>
      )}
    </section>
  );
}
