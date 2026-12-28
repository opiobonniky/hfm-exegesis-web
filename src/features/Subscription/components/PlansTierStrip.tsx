import { useLanguage } from "@/components/languages/languageProvider";
import { displayNumber } from "@/services/numberLocale/format";
import { Button } from "@/components/ui/button";
import { useCallback, useEffect, useState } from "react";
import { Check, Loader2 } from "lucide-react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useSubscription } from "@/hooks/useSubscription";
import { sendGetRequest, sendPostRequest } from "@/services/api";
import type { StudyPlanCatalogue } from "../types";
import { GOOGLE_PLAY_URL, IOS_TESTFLIGHT_URL, isAndroidBrowser, isMobileBrowser, planInviteLinks, readPlanInvite } from "../utils/planInviteLinks";
import { StudyPlanMembers } from "./StudyPlanMembers";
import { annualSavings } from "../utils/seatPricing";
import { cn } from "@/lib/utils";

export function PlansTierStrip({ compact = false }: { compact?: boolean }) {
  const { lang, tt } = useLanguage();
  const { userInfo } = useAuth();
  const signedIn = !!userInfo;
  const { subscriptionTier, isExpired, isAdminUser, refresh } = useSubscription();
  const [billingIssue, setBillingIssue] = useState(false);
  const hasActivePlan = !!userInfo && (isAdminUser || (subscriptionTier !== "free" && !isExpired));
  const canSubscribe = !hasActivePlan && !(signedIn && billingIssue);
  const navigate = useNavigate();
  const { pathname, state } = useLocation();
  const [search] = useSearchParams();
  const startsAnnual = ["individual", "family", "group"].includes(subscriptionTier);
  const [interval, setInterval] = useState<"month" | "year">(() =>
    state?.billing === "year" ? "year" : state?.billing === "month" ? "month" : startsAnnual ? "year" : "month");
  const invite = readPlanInvite(search);
  const checkoutResult = search.get("subscription");
  const inviteLinks = invite ? planInviteLinks(invite, window.location.origin) : null;
  const mobileBrowser = isMobileBrowser(navigator.userAgent);
  const androidBrowser = isAndroidBrowser(navigator.userAgent);
  const [catalogue, setCatalogue] = useState<StudyPlanCatalogue>();
  const [catalogueState, setCatalogueState] = useState<"loading" | "ready" | "error">("loading");
  const [counts, setCounts] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const loadCatalogue = useCallback(async () => {
    setCatalogueState("loading");
    try {
      const result = await sendGetRequest<StudyPlanCatalogue>("subscriptions", "study-plans");
      if (result.returnCode === 200 && result.returnData) {
        setCatalogue(result.returnData);
        setCatalogueState("ready");
      } else {
        setCatalogueState("error");
      }
    } catch {
      setCatalogueState("error");
    }
  }, []);
  useEffect(() => { void loadCatalogue(); }, [loadCatalogue]);
  useEffect(() => {
    if (signedIn && checkoutResult === "success") void refresh();
  }, [signedIn, checkoutResult, refresh]);
  const money = (amount: number) => displayNumber(amount, lang, {
    style: "currency", currency: "USD", minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
  });
  const planFeatures = [
    tt("Bible Reading"),
    tt("Verse Explanations and Word Studies"),
    tt("Bible Reading Plans"),
    tt("Daily Verses and Devotionals"),
    tt("Journaling and Reflection"),
  ];
  const periodPlans = interval === "year" ? catalogue?.annualPlans : catalogue?.plans;
  const plans = [
    {
      id: "individual", title: tt("Individual"), price: 10, members: tt("For one person"),
      description: tt("A personal study rhythm for Scripture, word studies, and journaling."),
      choose: tt("Choose Individual"),
    },
    {
      id: "family", title: tt("Family"), price: 29, members: tt("Includes up to {count} members, including the owner").replace("{count}", displayNumber(5, lang)),
      extra: 4.99,
      description: tt("Study together as a family. Each member gets a private account and journal."),
      choose: tt("Choose Family"),
    },
    {
      id: "group", title: tt("Group"), price: 59, members: tt("Includes up to {count} members, including the owner").replace("{count}", displayNumber(50, lang)),
      extra: 2.99,
      description: tt("Tools for a small church or Bible study group, with private member journals."),
      choose: tt("Choose Group"),
    },
  ].map(plan => {
    const published = periodPlans?.find(item => item.id === plan.id);
    const price = published ? published.price / 100 : interval === "year" ? Math.round(plan.price * 100 * 12 * .85) / 100 : plan.price;
    const extra = published?.extraPrice !== undefined ? published.extraPrice / 100 :
      plan.extra === undefined ? undefined : interval === "year" ? Math.round(plan.extra * 100 * 12 * .85) / 100 : plan.extra;
    const monthlyPublished = catalogue?.plans?.find(item => item.id === plan.id);
    const monthly = monthlyPublished ?? {
      price: plan.price * 100,
      extraPrice: plan.extra === undefined ? undefined : Math.round(plan.extra * 100),
    };
    return { ...plan, price, extra, monthly };
  });
  const available = (id: string, price: number, extra?: number) => periodPlans?.some(plan =>
    plan.id === id && plan.price === Math.round(price * 100) && plan.extraPrice === (extra === undefined ? undefined : Math.round(extra * 100)) &&
    plan.checkoutAvailable);

  const checkout = async (id: string) => {
    if (!userInfo) {
      navigate(`/login?${new URLSearchParams({ next: "plans", ...(invite ? { invite } : {}) })}`, {
        state: { billing: interval, plan: id },
      });
      return;
    }
    setBusy(id);
    setError("");
    try {
      const result = await sendPostRequest<{ url: string }>("subscriptions", "create-checkout-session", {
        tier: id, interval, extraMembers: Number(counts[id] || 0),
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
    const current = hasActivePlan && subscriptionTier === (interval === "month" ? `${plan.id}_monthly` : plan.id);
    const extra = plan.extra !== undefined;
    const count = counts[plan.id] || "0";
    const seats = Number(count);
    const valid = /^\d+$/.test(count) && seats <= (catalogue?.maxExtraMembers ?? 0);
    const savings = interval === "year" && valid ? annualSavings(plan.monthly, {
      price: Math.round(plan.price * 100),
      extraPrice: plan.extra === undefined ? undefined : Math.round(plan.extra * 100),
    }, seats) : 0;
    const popular = plan.id === "family";
    return (
      <article key={plan.id} className={cn("flex min-w-0 flex-col gap-2 rounded-2xl border bg-card p-3 [overflow-wrap:anywhere] sm:p-5",
        (current || popular) && "border-primary", popular && "shadow-sm ring-1 ring-primary/20")}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-bold text-foreground">{plan.title}</h2>
          <div className="flex flex-wrap gap-1.5">
            {current && (
              <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-semibold text-primary">{tt("Your plan")}</span>
            )}
            {popular && !current && (
              <span className="rounded-full bg-primary px-2 py-0.5 text-xs font-semibold text-primary-foreground">{tt("Most popular")}</span>
            )}
          </div>
        </div>
        <div>
          <p className="text-2xl font-bold text-foreground">
            {money(plan.price)} <span className="text-sm font-medium text-muted-foreground">{interval === "year" ? tt("billed yearly") : tt("per month")}</span>
          </p>
          {interval === "year" && <p className="mt-0.5 text-xs text-muted-foreground">{tt("Equivalent to {price} per month.").replace("{price}", money(plan.price / 12))}</p>}
          {savings > 0 && (
            <p aria-live="polite" className="mt-1.5 inline-flex items-center rounded-full bg-emerald-500/10 px-2 py-0.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
              {tt("Save {amount} a year").replace("{amount}", money(savings / 100))}
            </p>
          )}
        </div>
        <p className="text-sm font-semibold text-foreground">{plan.members}</p>
        {extra && (
          <p className="text-xs text-muted-foreground">
            {(interval === "year" ? tt("Additional members are {price} each per year.") : tt("Additional members are {price} each per month.")).replace("{price}", money(plan.extra ?? 0))}
            {interval === "year" && !!plan.monthly.extraPrice && (
              <span className="mt-1 block font-semibold text-foreground">
                <s>{money(plan.monthly.extraPrice * 12 / 100)}</s> → {money(plan.extra ?? 0)}
              </span>
            )}
          </p>
        )}
        {plan.id === "individual" && <p className="text-xs text-muted-foreground">{tt("Additional members are not available on Individual.")}</p>}
        <p className="text-sm leading-relaxed text-muted-foreground">{plan.description}</p>
        <ul className="space-y-1 text-xs leading-relaxed text-muted-foreground">
          {planFeatures.map(feature => (
            <li key={feature} className="flex items-start gap-1.5">
              <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" aria-hidden="true" />
              <span>{feature}</span>
            </li>
          ))}
        </ul>
        {canSubscribe && extra && available(plan.id, plan.price, plan.extra) && (
          <label className="mt-1 text-sm">
            {tt("Additional members")}
            <input className="mt-1 min-h-11 w-full rounded-md border bg-background p-2 text-base" type="number"
              min={0} step={1} max={catalogue?.maxExtraMembers} value={counts[plan.id] ?? "0"}
              onChange={event => setCounts(previous => ({ ...previous, [plan.id]: event.target.value }))} />
            {valid && <span aria-live="polite" className="mt-1 block text-sm font-semibold">
              {(interval === "year" ? tt("Annual total: {price}") : tt("Monthly total: {price}")).replace("{price}", money(plan.price + seats * (plan.extra ?? 0)))}
            </span>}
          </label>
        )}
        {canSubscribe && (
          <Button className="mt-auto h-auto min-h-11 w-full whitespace-normal py-2" disabled={!available(plan.id, plan.price, plan.extra) || !!busy ||
            !valid}
            onClick={() => void checkout(plan.id)}>
            {busy === plan.id && <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />}
            {plan.choose}
          </Button>
        )}
      </article>
    );
  };

  const planGrid = "grid gap-3 [@container(min-width:36rem)]:grid-cols-2 [@container(min-width:48rem)]:grid-cols-3 [@container(min-width:48rem)]:gap-5";

  return (
    <section aria-label={tt("Compare Plans")} className={cn("min-w-0 bg-background [container-type:inline-size]",
      compact ? "px-3 py-4 sm:px-5 sm:py-6 lg:px-8" : "px-4 py-10 sm:px-6 sm:py-14")}>
      {inviteLinks && !userInfo && (
        <div className="mx-auto mb-8 max-w-xl space-y-4 rounded-2xl border border-primary/20 bg-card p-5 text-center sm:p-7">
          <h2 className="text-xl font-bold">{tt("You have a plan invitation")}</h2>
          <p className="text-sm text-muted-foreground">
            {tt("New to Exegesis? Create a free account with the email that received this invitation, then verify it to join the shared plan.")}
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Button asChild><Link to={inviteLinks.register}>{tt("Create an account to accept")}</Link></Button>
            <Button asChild variant="outline">
              {mobileBrowser ? (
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
                <Link to={inviteLinks.login}>{tt("Sign in to accept")}</Link>
              )}
            </Button>
          </div>
          {mobileBrowser && (
            <p className="text-sm"><Link className="underline" to={inviteLinks.login}>{tt("Continue in browser")}</Link></p>
          )}
          <div className="space-y-2 border-t pt-4 text-sm">
            <p className="font-medium">{tt("Get Exegesis on your phone")}</p>
            <div className="flex flex-wrap justify-center gap-4">
              <a className="font-medium text-primary underline" href={GOOGLE_PLAY_URL} target="_blank" rel="noopener noreferrer">Google Play</a>
              <a className="font-medium text-primary underline" href={IOS_TESTFLIGHT_URL} target="_blank" rel="noopener noreferrer">iOS (TestFlight)</a>
            </div>
            <p className="text-muted-foreground">{tt("After installing, reopen this invitation or sign in with the invited email and visit My Plan.")}</p>
          </div>
        </div>
      )}
      {userInfo && (
        <StudyPlanMembers
          key={`${userInfo.id}:${invite ?? ""}`}
          invitationId={invite}
          onBillingIssue={setBillingIssue}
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
      {(!inviteLinks || userInfo) && !hasActivePlan && catalogue && !plans.some(plan => available(plan.id, plan.price, plan.extra)) && (
        <p className="mx-auto mb-6 max-w-5xl text-center text-sm text-muted-foreground">
          {tt("Online checkout for these plans is not available yet.")}
        </p>
      )}
      {checkoutResult === "success" && <p role="status" className="mb-6 text-center">{tt("Checkout completed. Plan access is confirmed after payment.")}</p>}
      {checkoutResult === "cancelled" && <p role="status" className="mb-6 text-center">{tt("Checkout was canceled. You can choose a plan when ready.")}</p>}
      {error && <p role="alert" className="mb-6 text-center text-destructive">{error}</p>}
      <div className="mx-auto mb-5 flex max-w-3xl flex-wrap items-center justify-center gap-2 rounded-2xl border border-primary/25 bg-primary/5 px-4 py-3 text-center">
        <span className="rounded-full bg-primary px-2.5 py-1 text-xs font-bold text-primary-foreground">{tt("Save 15%")}</span>
        <p className="text-sm font-semibold text-foreground sm:text-base">{tt("Choose yearly billing and save 15% on every plan.")}</p>
      </div>
      <div role="group" aria-label={tt("Billing interval")} className="mb-5 flex flex-wrap justify-center gap-3">
        <Button type="button" variant={interval === "month" ? "default" : "outline"} aria-pressed={interval === "month"} onClick={() => setInterval("month")}>{tt("Monthly")}</Button>
        <Button type="button" variant={interval === "year" ? "default" : "outline"} aria-pressed={interval === "year"} onClick={() => setInterval("year")}>{tt("Annual — save 15%")}</Button>
      </div>
      {catalogueState === "loading" && !catalogue && (
        <p role="status" className="mb-5 flex items-center justify-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          {tt("Loading plan prices…")}
        </p>
      )}
      {catalogueState === "error" && (
        <div role="alert" className="mb-5 flex flex-wrap items-center justify-center gap-3 text-sm text-muted-foreground">
          <span>{tt("Could not load plan prices.")}</span>
          <Button type="button" variant="outline" size="sm" onClick={() => void loadCatalogue()}>{tt("Retry")}</Button>
        </div>
      )}
      {!canSubscribe ? (
        <details className="mx-auto max-w-5xl rounded-2xl border bg-card px-3 sm:px-4">
          <summary className="min-h-11 cursor-pointer py-3 text-sm font-semibold text-foreground">{tt("Compare other plans")}</summary>
          <div className={cn(planGrid, "pb-3")}>{plans.map(planCard)}</div>
        </details>
      ) : (!inviteLinks || userInfo) && (
        <div className={cn(planGrid, "mx-auto max-w-5xl")}>{plans.map(planCard)}</div>
      )}
    </section>
  );
}
