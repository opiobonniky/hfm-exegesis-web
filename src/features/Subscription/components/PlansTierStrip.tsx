import { useLanguage } from "@/components/languages/languageProvider";
import { displayNumber } from "@/services/numberLocale/format";
import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useSubscription } from "@/hooks/useSubscription";
import { sendGetRequest, sendPostRequest } from "@/services/api";
import { StudyPlanMembers } from "./StudyPlanMembers";

interface StudyPlanCatalogue {
  plans: { id: string; price: number; includedMembers: number; extraPrice?: number; checkoutAvailable: boolean }[];
  maxExtraMembers: number;
}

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
  const features = [
    tt("Bible Reading"),
    tt("Verse Explanations and Word Studies"),
    tt("Bible Reading Plans"),
    tt("Daily Verses and Devotionals"),
    tt("Journaling and Reflection"),
  ];
  const plans = [
    {
      id: "individual", title: tt("Individual"), price: 10, members: tt("For one person"),
      description: tt("Build a Bible study rhythm that fits your day. Read Scripture, explore the meaning of a verse or word, and use your journal to reflect on what you’re learning."),
      choose: tt("Choose Individual"),
    },
    {
      id: "family", title: tt("Family"), price: 29, members: tt("Includes up to {count} members").replace("{count}", displayNumber(5, lang)),
      extra: 4.99,
      description: tt("Make Bible study part of your family’s week. Follow the same reading plan and talk about what stood out, or let each person study at their own pace. Each member has their own account and private journal."),
      choose: tt("Choose Family"),
    },
    {
      id: "group", title: tt("Group"), price: 59, members: tt("Includes up to {count} members").replace("{count}", displayNumber(50, lang)),
      extra: 2.99,
      description: tt("Give your small church or Bible study group tools to dig into Scripture between gatherings. Members can read ahead, look up verses and words, and come ready to discuss what they’ve learned. Each member has their own account and private journal."),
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

  return (
    <section aria-label={tt("Compare Plans")} className="bg-background px-4 py-10 sm:px-6 sm:py-14">
      {invite && !userInfo && (
        <div className="mx-auto mb-8 max-w-xl space-y-3 rounded-2xl border bg-card p-5 text-center">
          <h2 className="text-xl font-bold">{tt("You have a plan invitation")}</h2>
          <p>{tt("Sign in with the verified email that received this invitation.")}</p>
          <Button asChild><Link to={`/login?${new URLSearchParams({ next: "plans", invite })}`}>{tt("Sign in to accept")}</Link></Button>
          <p className="text-sm text-muted-foreground">
            <Link className="underline" to="/register">{tt("Create an account")}</Link>
            {" · "}{tt("Reopen the invitation after verifying your email.")}
          </p>
        </div>
      )}
      {userInfo && <StudyPlanMembers key={`${userInfo.id}:${invite ?? ""}`} invitationId={invite} />}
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
      <div className="mx-auto grid max-w-5xl gap-6 md:grid-cols-3">
        {plans.map(plan => (
          <article key={plan.id} className="flex flex-col gap-3 rounded-3xl border border-border bg-card p-6">
            <h2 className="text-xl font-bold text-foreground">{plan.title}</h2>
            <p className="text-3xl font-bold text-foreground">
              {money(plan.price)} <span className="text-sm font-medium text-muted-foreground">{tt("per month")}</span>
            </p>
            <p className="text-sm font-semibold text-foreground">{plan.members}</p>
            {plan.extra !== undefined && (
              <p className="text-sm text-muted-foreground">
                {tt("Additional members are {price} each per month.").replace("{price}", money(plan.extra))}
              </p>
            )}
            <p className="text-sm leading-relaxed text-muted-foreground">{plan.description}</p>
            <h3 className="text-sm font-semibold text-foreground">{tt("Included features")}</h3>
            <ul className="mb-3 list-disc space-y-1 ps-5 text-sm text-foreground">
              {features.map(feature => <li key={feature}>{feature}</li>)}
            </ul>
            {hasActivePlan && subscriptionTier === `${plan.id}_monthly` && (
              <p className="font-medium text-primary">{tt("Your plan access")}</p>
            )}
            {!hasActivePlan && plan.extra !== undefined && available(plan.id, plan.price, plan.extra) && (
              <label className="text-sm">
                {tt("Additional members")}
                <input className="mt-1 w-full rounded-md border bg-background p-2" type="number"
                  min={0} step={1} max={catalogue?.maxExtraMembers} value={counts[plan.id] ?? "0"}
                  onChange={event => setCounts(previous => ({ ...previous, [plan.id]: event.target.value }))} />
                <span className="mt-1 block text-muted-foreground">
                  {tt("Monthly total: {price}").replace("{price}", money(plan.price + Number(counts[plan.id] || 0) * plan.extra))}
                </span>
              </label>
            )}
            {!hasActivePlan && <Button className="mt-auto w-full"
              disabled={!available(plan.id, plan.price, plan.extra) || !!busy ||
                !/^\d*$/.test(counts[plan.id] ?? "") || Number(counts[plan.id] || 0) > (catalogue?.maxExtraMembers ?? 0)}
               onClick={() => void checkout(plan.id)}>{plan.choose}</Button>}
          </article>
        ))}
      </div>
    </section>
  );
}
