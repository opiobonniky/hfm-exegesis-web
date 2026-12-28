import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useLanguage } from "@/components/languages/languageProvider";
import { sendPostRequest } from "@/services/api";
import { formatTierLabel, useSubscription } from "@/hooks/useSubscription";
import { displayDate, displayNumber } from "@/services/numberLocale/format";
import type { StudyPlanCatalogue } from "../types";
import { annualSavings, monthlyFor, seatPricing } from "../utils/seatPricing";

interface Members {
  renewalGraceUntil?: string | null;
  limit: number;
  members: { id: string; email: string; acceptedAt: string | null; withinLimit: boolean }[];
  membership: { id: string; ownerName: string; active: boolean } | null;
  invitations: { id: string; ownerName: string; expiresAt?: string }[];
  personalPlanBlocksAcceptance?: boolean;
  billingInterval?: "month" | "year";
}

interface Props {
  onBillingIssue?: (failed: boolean) => void;
  invitationId: string | null;
  catalogue?: StudyPlanCatalogue;
}

function ConfirmMembershipChange({ label, title, description, disabled, onConfirm }: {
  label: string;
  title: string;
  description: string;
  disabled: boolean;
  onConfirm: () => void;
}) {
  const { tt } = useLanguage();
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="outline" size="sm" className="h-auto min-h-11 whitespace-normal py-2" disabled={disabled}>{label}</Button>
      </AlertDialogTrigger>
      <AlertDialogContent className="max-h-[90dvh] w-[calc(100%-1.5rem)] max-w-md overflow-y-auto rounded-2xl border-destructive/20 bg-card p-4 sm:p-6">
        <AlertDialogHeader className="text-start sm:text-start">
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel className="min-h-11">{tt("Go back")}</AlertDialogCancel>
          <AlertDialogAction className="h-auto min-h-11 whitespace-normal bg-destructive py-2 text-destructive-foreground hover:bg-destructive/90"
            disabled={disabled} onClick={onConfirm}>{label}</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

/** Compact label/value tile used by the plan summary. */
function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0 rounded-xl border bg-muted/20 p-2.5 first:col-span-2 [@container(min-width:22rem)]:first:col-span-1 first:last:col-span-full">
      <p className="text-xs font-medium leading-tight text-muted-foreground [overflow-wrap:anywhere]">{label}</p>
      <p className="mt-1 text-base font-bold leading-tight text-foreground [overflow-wrap:anywhere]">{value}</p>
    </div>
  );
}

export function StudyPlanMembers({ invitationId, catalogue, onBillingIssue }: Props) {
  const { tt, lang } = useLanguage();
  const { subscriptionTier, refresh, isExpired, accessExpiresAt } = useSubscription();
  const [data, setData] = useState<Members>();
  useEffect(() => {
    if (data) onBillingIssue?.(!!data.renewalGraceUntil);
  }, [data, onBillingIssue]);
  const [loadState, setLoadState] = useState<"loading" | "ready" | "error">("loading");
  const [email, setEmail] = useState("");
  const [notice, setNotice] = useState("");
  const [paymentUrl, setPaymentUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const [recentInvite, setRecentInvite] = useState<{ id: string; email: string; account?: string }>();
  const [manualCopyId, setManualCopyId] = useState("");
  const [seatTarget, setSeatTarget] = useState<number | null>(null);
  const memberRequest = useRef(0);

  const load = useCallback(async () => {
    const request = ++memberRequest.current;
    setLoadState("loading");
    try {
      const result = await sendPostRequest<Members>("subscriptions", "members", {});
      if (request !== memberRequest.current) return;
      if (result.returnCode === 200 && result.returnData) {
        setData(result.returnData);
        setLoadState("ready");
      } else {
        setLoadState("error");
      }
    } catch {
      if (request === memberRequest.current) setLoadState("error");
    }
  }, []);

  useEffect(() => {
    void load();
    return () => { memberRequest.current += 1; };
  }, [load, subscriptionTier]);

  useEffect(() => {
    const refreshMembers = () => { void load(); };
    window.addEventListener("plan-invitations:changed", refreshMembers);
    window.addEventListener("subscription:changed", refreshMembers);
    window.addEventListener("focus", refreshMembers);
    return () => {
      window.removeEventListener("plan-invitations:changed", refreshMembers);
      window.removeEventListener("subscription:changed", refreshMembers);
      window.removeEventListener("focus", refreshMembers);
    };
  }, [load]);

  const planId = subscriptionTier.replace(/_monthly$/, "");
  const annual = data?.billingInterval === "year" || (subscriptionTier !== "free" && !subscriptionTier.endsWith("_monthly"));
  const plan = (annual ? catalogue?.annualPlans : catalogue?.plans)?.find(item => item.id === planId);
  const money = (cents: number) => displayNumber(cents / 100, lang, {
    style: "currency", currency: "USD", minimumFractionDigits: cents % 100 === 0 ? 0 : 2,
  });

  const pricing = plan && data
    ? seatPricing({
        price: plan.price,
        includedMembers: plan.includedMembers,
        extraPrice: plan.extraPrice,
        limit: data.limit,
        memberCount: data.members.length,
      })
    : undefined;
  const currentExtra = pricing?.currentExtra ?? 0;
  useEffect(() => { setSeatTarget(currentExtra); }, [currentExtra]);

  const target = seatTarget ?? currentExtra;
  const currentMonthly = pricing?.currentMonthly ?? 0;
  const nextMonthly = plan ? monthlyFor(plan.price, plan.extraPrice, target) : 0;
  const delta = nextMonthly - currentMonthly;
  const monthlyPlan = catalogue?.plans.find(item => item.id === planId);
  const savings = annual && plan && monthlyPlan ? annualSavings(monthlyPlan, plan, target) : 0;
  const savingsLabel = savings > 0 ? tt("Save {amount} a year").replace("{amount}", money(savings)) : null;
  const reservedSeats = pricing?.reservedSeats ?? 1;
  const minExtra = pricing?.minExtra ?? 0;
  const maxExtra = catalogue?.maxExtraMembers ?? 950;
  const openSeats = pricing?.openSeats ?? 0;

  const change = async (action: string, id?: string) => {
    if (action === "quantity" && !plan?.extraPrice) return;
    setBusy(true);
    setNotice("");
    setPaymentUrl("");
    try {
      const invitedEmail = email;
      const payload = action === "quantity" ? { extraMembers: target }
        : { action, ...(id ? { id } : {}), ...(action === "invite" ? { email } : {}) };
      const result = await sendPostRequest("subscriptions", `members/${action === "quantity" ? "quantity" : "change"}`, payload);
      if (result.returnCode !== 200) {
        setPaymentUrl(result.returnData?.url || "");
        throw new Error(result.returnMessage);
      }
      if (action === "invite") {
        setEmail("");
        setManualCopyId("");
        if (result.returnData?.id && !result.returnData.accepted) {
          setRecentInvite({ id: result.returnData.id, email: invitedEmail.trim(), account: result.returnData.account });
        }
      } else if (action === "remove") {
        if (id === recentInvite?.id) setRecentInvite(undefined);
        if (id === manualCopyId) setManualCopyId("");
      }
      if (action === "quantity") setNotice(tt("Seats updated"));
      else if (action === "invite") {
        if (!result.returnData?.id) setNotice(result.returnMessage || tt("Invitation created"));
      }
      else setNotice(result.returnMessage || tt("Plan updated"));
      await Promise.all([load(), refresh()]);
      if (action === "accept") window.dispatchEvent(new Event("plan-invitations:changed"));
    } catch (error) {
      setNotice(error instanceof Error ? error.message : tt("Could not update the plan"));
    } finally { setBusy(false); }
  };

  const inviteLink = (id: string) => new URL(`/sower/invite?${new URLSearchParams({ invite: id })}`, window.location.origin).href;
  const copyInvite = async (id: string) => {
    try {
      await navigator.clipboard.writeText(inviteLink(id));
      setNotice(tt("Invitation link copied"));
    } catch {
      setManualCopyId(id);
      setNotice(tt("Copy the invitation link below."));
    }
  };

  const manage = async () => {
    setBusy(true);
    try {
      const result = await sendPostRequest<{ url: string }>("subscriptions", "create-portal-session", {});
      if (!result.returnData?.url) throw new Error(result.returnMessage);
      window.location.assign(result.returnData.url);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : tt("Could not open billing"));
      setBusy(false);
    }
  };

  const ownsPlan = !!data?.limit || (subscriptionTier !== "free" && !isExpired && !data?.membership?.active);
  const deadline = data?.renewalGraceUntil;
  const hasPlan = ownsPlan || !!deadline || !!data?.membership || !!data?.invitations.length;
  if (!hasPlan && !invitationId && loadState !== "error") return null;

  const invitations = [...(data?.invitations ?? [])].sort((left, right) =>
    Number(right.id === invitationId) - Number(left.id === invitationId));

  return (
    <section id="plan-members" aria-label={tt("Manage your plan")} className="mx-auto mb-4 max-w-5xl space-y-4 rounded-2xl border bg-card p-3 [container-type:inline-size] sm:mb-6 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0">
          <h2 className="text-lg font-bold leading-tight">{tt("My plan")}</h2>
          <p className="mt-1 text-sm leading-5 text-muted-foreground">{tt("Seats, members, and billing in one place.")}</p>
        </div>
        {(ownsPlan || deadline || (data?.personalPlanBlocksAcceptance && invitations.length > 0)) &&
           <Button variant="outline" className="h-auto min-h-11 whitespace-normal py-2" disabled={busy} onClick={() => void manage()}>{tt("Manage billing")}</Button>}
      </div>

      {!data && loadState === "loading" && <p role="status" className="text-sm text-muted-foreground">{tt("Loading your plan…")}</p>}
      {loadState === "error" && (
        <div className="flex flex-wrap items-center gap-3">
          <p role="alert" className="text-sm text-muted-foreground">{tt("Could not load your plan. Try again to see your members and invitations.")}</p>
          <Button variant="outline" onClick={() => void load()}>{tt("Retry")}</Button>
        </div>
      )}
      {deadline && <p role="alert" className="text-sm">
        {tt("Renewal payment failed. Update your payment method in billing.")}{" "}
        {new Date(deadline).getTime() <= Date.now() ? tt("Access paused.") :
          tt("Access continues until {date}.").replace("{date}", displayDate(deadline, lang, {
            year: "numeric", month: "short", day: "numeric", hour: "numeric", minute: "2-digit",
          }))}
      </p>}
      {notice && <p role="status" className="text-sm">{notice}</p>}
      {paymentUrl.startsWith("https://") && (
        <a className="inline-flex text-sm font-semibold underline" href={paymentUrl}>{tt("Complete payment to activate the new seats")}</a>
      )}

      {ownsPlan && data && (
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-2 [@container(min-width:22rem)]:grid-cols-3">
            <Stat label={tt("Plan")} value={formatTierLabel(subscriptionTier)} />
            {plan && <Stat label={annual ? tt("Annual total") : tt("Monthly total")} value={money(currentMonthly)} />}
            {data.limit > 0 && <Stat label={tt("Seats used")} value={`${reservedSeats} / ${data.limit}`} />}
          </div>
          {!deadline && accessExpiresAt && !/^(legacy|covenant)_sower/.test(subscriptionTier) && (
            <p className="text-xs text-muted-foreground">
              {tt("Renews {date}").replace("{date}", displayDate(accessExpiresAt, lang))}
            </p>
          )}
          {/^(legacy|covenant)_sower/.test(subscriptionTier) && (
            <p className="text-sm text-muted-foreground">
              {tt("Your current plan is retired. Open billing to manage it before choosing a new plan.")}
            </p>
          )}
        </div>
      )}

      {ownsPlan && !deadline && data && !!plan?.extraPrice && (
        <div className="rounded-xl border bg-muted/20 p-3 sm:p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-sm font-semibold">{tt("Additional seats")}</p>
              <p className="text-xs text-muted-foreground">
                {(annual ? tt("Each additional seat is {price} per year.") : tt("Each additional seat is {price} per month.")).replace("{price}", money(plan.extraPrice))}
                {annual && !!monthlyPlan?.extraPrice && (
                  <span className="mt-1 block font-semibold text-foreground">
                    <s>{money(monthlyPlan.extraPrice * 12)}</s> → {money(plan.extraPrice)}
                  </span>
                )}
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-1.5">
              <Button type="button" variant="outline" size="icon" className="size-11" aria-label={tt("Remove a seat")}
                disabled={busy || target <= minExtra} onClick={() => setSeatTarget(Math.max(minExtra, target - 1))}>−</Button>
              <span className="min-w-8 text-center text-base font-semibold tabular-nums">{displayNumber(target, lang)}</span>
              <Button type="button" variant="outline" size="icon" className="size-11" aria-label={tt("Add a seat")}
                disabled={busy || target >= maxExtra} onClick={() => setSeatTarget(Math.min(maxExtra, target + 1))}>+</Button>
            </div>
          </div>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-t pt-2 text-sm">
            <span className="text-xs text-muted-foreground">
              {tt("Base plan {base} + {seats} additional × {price}")
                .replace("{base}", money(plan.price))
                .replace("{seats}", String(target))
                .replace("{price}", money(plan.extraPrice))}
            </span>
            <span aria-live="polite" className="font-semibold">
              {money(nextMonthly)}<span className="font-normal text-muted-foreground"> {annual ? tt("/year") : tt("/month")}</span>
            </span>
          </div>
          {savingsLabel && <p aria-live="polite" className="mt-1 text-sm font-semibold text-emerald-700 dark:text-emerald-300">{savingsLabel}</p>}
          {delta !== 0 && (
            <p className="mt-1 text-xs text-muted-foreground">
              {delta > 0
                ? (annual ? tt("Adds {amount} per year.") : tt("Adds {amount} per month.")).replace("{amount}", money(delta))
                : (annual ? tt("Removes {amount} per year.") : tt("Removes {amount} per month.")).replace("{amount}", money(Math.abs(delta)))}
            </p>
          )}
          <div className="mt-3">
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button type="button" className="h-auto min-h-11 w-full whitespace-normal py-2 [@container(min-width:30rem)]:w-auto" disabled={busy || delta === 0}>{tt("Review seat change")}</Button>
              </AlertDialogTrigger>
              <AlertDialogContent className="max-h-[90dvh] w-[calc(100%-1.5rem)] max-w-md gap-3 overflow-y-auto rounded-2xl border-primary/20 bg-card p-4 sm:gap-5 sm:p-6">
                <AlertDialogHeader className="text-start sm:text-start">
                  <AlertDialogTitle className="text-xl">
                    {delta > 0 ? tt("Add additional seats") : tt("Remove additional seats")}
                  </AlertDialogTitle>
                  <AlertDialogDescription>
                    {tt("Additional seats: {from} → {to}")
                      .replace("{from}", displayNumber(currentExtra, lang))
                      .replace("{to}", displayNumber(target, lang))}
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <dl className="grid grid-cols-2 gap-2 rounded-xl border border-primary/20 bg-primary/10 p-3 sm:gap-4 sm:p-4">
                  <div className="min-w-0 [overflow-wrap:anywhere]">
                    <dt className="text-sm text-muted-foreground">{annual ? tt("Current annual total") : tt("Current monthly total")}</dt>
                    <dd className="mt-1 font-semibold">{money(currentMonthly)}</dd>
                  </div>
                  <div className="min-w-0 [overflow-wrap:anywhere]">
                    <dt className="text-sm font-medium text-foreground">{annual ? tt("New annual total") : tt("New monthly total")}</dt>
                    <dd className="mt-1 text-xl font-bold text-primary">{money(nextMonthly)}</dd>
                    {savingsLabel && <dd className="text-sm font-semibold text-emerald-700 dark:text-emerald-300">{savingsLabel}</dd>}
                  </div>
                </dl>
                <div className="rounded-xl border border-amber-500/25 bg-amber-500/10 p-3 sm:p-4">
                  <p className="text-sm font-semibold text-foreground">
                    {delta > 0 ? tt("What you’ll pay today") : tt("How the credit works")}
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                    {delta > 0
                      ? tt("Stripe invoices the prorated cost for the rest of this billing period now. Any amount due can be charged immediately. Seats become available once payment succeeds.")
                      : tt("Stripe applies any prorated credit for unused time to future billing. Removing seats does not issue an immediate refund.")}
                  </p>
                </div>
                <AlertDialogFooter>
                  <AlertDialogCancel className="min-h-11">{tt("Cancel")}</AlertDialogCancel>
                  <AlertDialogAction className="h-auto min-h-11 whitespace-normal py-2" disabled={busy || delta === 0 || target < minExtra || target > maxExtra}
                    onClick={() => void change("quantity")}>
                    {delta > 0 ? tt("Confirm and add seats") : tt("Confirm and remove seats")}
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
          <p className="mt-2 text-xs text-muted-foreground">
            {tt("Stripe prorates the change. Adding seats may invoice your payment method immediately.")}
          </p>
        </div>
      )}

      {!!data && data.limit > 1 && (
        <div className="space-y-3 border-t pt-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-semibold">{tt("Members")}</h3>
            <span className="text-sm text-muted-foreground">{tt("Open seats: {count}").replace("{count}", String(openSeats))}</span>
          </div>
          <form className="flex flex-col gap-2 [@container(min-width:25rem)]:flex-row" onSubmit={event => { event.preventDefault(); void change("invite"); }}>
            <Input type="email" required value={email} placeholder={tt("Member email")}
              aria-label={tt("Member email")} onChange={event => setEmail(event.target.value)} className="h-11 min-w-0 flex-1 text-base" />
            <Button className="h-auto min-h-11 whitespace-normal py-2" disabled={busy || openSeats === 0}>{tt("Invite member")}</Button>
          </form>
          <p className="text-xs text-muted-foreground">
            {tt("An invitation reserves a seat for seven days. Only the invited account with that verified email can accept.")}
          </p>
          {openSeats === 0 && !!plan?.extraPrice && (
            <p className="text-xs text-muted-foreground">
              {tt("All seats are reserved. Add a seat above to invite more members.")}
            </p>
          )}
          {recentInvite && (
            <div className="space-y-2 rounded-xl border border-primary/20 bg-primary/5 p-4" role="status">
              <p className="font-medium break-all">{tt("Invitation ready for {email}").replace("{email}", recentInvite.email)}</p>
              <p className="text-sm text-muted-foreground">
                {recentInvite.account === "none"
                  ? tt("They can create an account with this email, verify it, and accept the invitation. The link also offers the app download.")
                  : tt("They can open the invitation and accept it after signing in with this verified email.")}
              </p>
              <Button variant="outline" onClick={() => void copyInvite(recentInvite.id)}>{tt("Copy invitation link")}</Button>
            </div>
          )}
          {manualCopyId && (
            <label className="block text-sm">{tt("Invitation link")}
              <Input className="mt-1" readOnly value={inviteLink(manualCopyId)} onFocus={event => event.currentTarget.select()} />
            </label>
          )}
          <div className="divide-y">
            {data.members.map(member => (
              <div key={member.id} className="grid items-center gap-2 py-2 [@container(min-width:33rem)]:grid-cols-[minmax(0,1fr)_auto]">
                <div className="min-w-0">
                  <p className="text-sm font-medium [overflow-wrap:anywhere]">{member.email}</p>
                  <p className="text-xs text-muted-foreground">
                    {tt(!member.withinLimit ? "Over seat limit" : member.acceptedAt ? "Active member" : "Invitation pending")}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {!member.acceptedAt && member.withinLimit && (
                    <Button variant="outline" size="sm" className="h-auto min-h-11 whitespace-normal py-2" onClick={() => void copyInvite(member.id)}>{tt("Copy link")}</Button>
                  )}
                  <ConfirmMembershipChange
                    label={tt(member.acceptedAt ? "Remove member" : "Cancel invitation")}
                    title={tt(member.acceptedAt ? "Remove this member from the plan?" : "Cancel this invitation?")}
                    description={member.acceptedAt
                      ? tt("This member will lose access through your plan.")
                      : tt("The invitation link will stop working and the reserved seat will become available.")}
                    disabled={busy} onConfirm={() => void change("remove", member.id)}
                  />
                </div>
              </div>
            ))}
            {!data.members.length && <p className="py-2 text-sm text-muted-foreground">{tt("No members have joined yet.")}</p>}
          </div>
        </div>
      )}

      {data?.membership && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border p-3">
          <div className="min-w-0 [overflow-wrap:anywhere]">
            <p className="font-medium">{data.membership.ownerName}</p>
            <p className="text-sm text-muted-foreground">{tt(data.membership.active ? "Active membership" : "Inactive membership")}</p>
          </div>
          <ConfirmMembershipChange label={tt("Leave plan")} title={tt("Leave this shared plan?")}
            description={tt("You will lose access through this plan. Your Exegesis account stays active.")}
            disabled={busy} onConfirm={() => void change("remove", data.membership?.id)} />
        </div>
      )}

      {invitationId && data && !invitations.some(item => item.id === invitationId) && data.membership?.id !== invitationId && (
        <p role="status">{tt("This invitation may have expired or may be for another account. Sign in with the invited email or ask the plan owner for a new link.")}</p>
      )}
      {data?.personalPlanBlocksAcceptance && invitations.length > 0 && (
        <p role="status">{tt("You can accept after your current paid plan ends. You can manage that plan in billing.")}</p>
      )}
      {invitations.map(invite => (
        <div key={invite.id} className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border p-3 ${invite.id === invitationId ? "border-primary" : ""}`}>
          <div className="min-w-0 [overflow-wrap:anywhere]">
            <p>{tt("Plan invitation from {name}").replace("{name}", invite.ownerName)}</p>
            {invite.expiresAt && <p className="text-sm text-muted-foreground">
              {tt("Expires {date}").replace("{date}", displayDate(invite.expiresAt, lang, {
                dateStyle: "medium", timeStyle: "short",
              }))}
            </p>}
          </div>
          <Button className="h-auto min-h-11 w-full whitespace-normal py-2 [@container(min-width:25rem)]:w-auto" disabled={busy || data?.personalPlanBlocksAcceptance} onClick={() => void change("accept", invite.id)}>{tt("Accept invitation")}</Button>
        </div>
      ))}
    </section>
  );
}
