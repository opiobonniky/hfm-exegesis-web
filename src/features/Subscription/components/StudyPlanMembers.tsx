import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/components/languages/languageProvider";
import { sendPostRequest } from "@/services/api";
import { useSubscription } from "@/hooks/useSubscription";

interface Members {
  limit: number;
  members: { id: string; email: string; acceptedAt: string | null; withinLimit: boolean }[];
  membership: { id: string; ownerName: string; active: boolean } | null;
  invitations: { id: string; ownerName: string }[];
}

export function StudyPlanMembers({ invitationId }: { invitationId: string | null }) {
  const { tt } = useLanguage();
  const { subscriptionTier, refresh, isExpired } = useSubscription();
  const [data, setData] = useState<Members>();
  const [email, setEmail] = useState("");
  const [quantity, setQuantity] = useState("");
  const [notice, setNotice] = useState("");
  const [paymentUrl, setPaymentUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const [recentInvite, setRecentInvite] = useState("");
  const [showBilling, setShowBilling] = useState(false);
  const memberRequest = useRef(0);
  const load = useCallback(async () => {
    const request = ++memberRequest.current;
    const result = await sendPostRequest<Members>("subscriptions", "members", {});
    if (request === memberRequest.current && result.returnCode === 200) setData(result.returnData);
  }, []);
  useEffect(() => { void load().catch(() => {}); }, [load, subscriptionTier]);
  useEffect(() => {
    const refreshMembers = () => { void load().catch(() => {}); };
    window.addEventListener("plan-invitations:changed", refreshMembers);
    window.addEventListener("subscription:changed", refreshMembers);
    return () => {
      window.removeEventListener("plan-invitations:changed", refreshMembers);
      window.removeEventListener("subscription:changed", refreshMembers);
    };
  }, [load]);
  const openSeats = Math.max(0, (data?.limit ?? 0) - (data?.members.length ?? 0) - 1);
  const inviteLink = (id: string) => new URL(`/sower?${new URLSearchParams({ invite: id })}`, window.location.origin).href;
  const copyInvite = async (id: string) => {
    try {
      await navigator.clipboard.writeText(inviteLink(id));
      setNotice(tt("Invitation link copied"));
    } catch {
      setRecentInvite(id);
      setNotice(tt("Copy the invitation link below."));
    }
  };

  const change = async (action: string, id?: string) => {
    if (action === "quantity" && !window.confirm(tt("Stripe prorates changes. Adding seats may charge your payment method immediately."))) return;
    setBusy(true);
    setNotice("");
    setPaymentUrl("");
    try {
      const invitedEmail = email;
      const payload = action === "quantity" ? { extraMembers: Number(quantity) }
        : { action, ...(id ? { id } : {}), ...(action === "invite" ? { email } : {}) };
      const result = await sendPostRequest("subscriptions", `members/${action === "quantity" ? "quantity" : "change"}`, payload);
      if (result.returnCode !== 200) {
        setPaymentUrl(result.returnData?.url || "");
        throw new Error(result.returnMessage);
      }
      if (action === "invite") {
        setEmail("");
        if (result.returnData?.id && !result.returnData.accepted) setRecentInvite(result.returnData.id);
      }
      if (action === "remove" && id === recentInvite) setRecentInvite("");
      if (action === "quantity") setQuantity("");
      setNotice(action === "invite"
        ? tt("Invitation created for {email}.").replace("{email}", invitedEmail)
        : result.returnMessage || tt("Plan updated"));
      await Promise.all([load(), refresh()]);
      if (action === "accept") window.dispatchEvent(new Event("plan-invitations:changed"));
    } catch (error) {
      setNotice(error instanceof Error ? error.message : tt("Could not update the plan"));
    } finally { setBusy(false); }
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
  const hasPlan = ownsPlan || !!data?.membership || !!data?.invitations.length;
  if (!hasPlan && !invitationId) return null;

  const invitations = [...(data?.invitations ?? [])].sort((left, right) =>
    Number(right.id === invitationId) - Number(left.id === invitationId));
  return (
    <section id="plan-members" aria-label={tt("Manage your plan")} className="mx-auto mb-10 max-w-5xl space-y-4 rounded-2xl border bg-card p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-bold">{tt("Manage your plan")}</h2>
        {ownsPlan &&
          <Button variant="outline" disabled={busy} onClick={() => setShowBilling(value => !value)}>{tt("Seats and billing")}</Button>}
      </div>
      {!data && <p role="status" className="text-sm text-muted-foreground">{tt("Loading your plan…")}</p>}
      {ownsPlan && /^(legacy|covenant)_sower/.test(subscriptionTier) && (
        <p className="text-sm text-muted-foreground">{tt("Your current plan is retired. Open billing to manage it before choosing a new plan.")}</p>
      )}
      {notice && <p role="status" className="text-sm">{notice}</p>}
      {paymentUrl.startsWith("https://") && <a href={paymentUrl} className="underline">{tt("Complete payment")}</a>}
      {!!data?.limit && (
        <>
          <p className="font-semibold">{tt("Open seats: {count}").replace("{count}", String(openSeats))}</p>
          <p className="text-sm text-muted-foreground">{tt("{used} of {limit} seats reserved, including the owner.").replace("{used}", String(data.members.length + 1)).replace("{limit}", String(data.limit))}</p>
          <form className="flex flex-wrap items-end gap-2" onSubmit={event => { event.preventDefault(); void change("invite"); }}>
            <label>{tt("Member email")}<input type="email" required value={email}
              onChange={event => setEmail(event.target.value)} className="block rounded-md border bg-background p-2" /></label>
            <Button disabled={busy || openSeats === 0}>{tt("Create invitation")}</Button>
          </form>
          <p className="text-sm text-muted-foreground">{tt("Enter their Exegesis sign-in email. Invitations appear in My Plan and are also sent by email.")}</p>
          <p className="text-sm text-muted-foreground">{tt("An invitation reserves a seat. Send the link to that address; only the invited account can accept it.")}</p>
          {recentInvite && (
            <div className="space-y-2 rounded-lg border p-3">
              <label className="block text-sm">{tt("Invitation link")}
                <input className="mt-1 w-full rounded-md border bg-background p-2" readOnly value={inviteLink(recentInvite)} />
              </label>
              <Button variant="outline" onClick={() => void copyInvite(recentInvite)}>{tt("Copy invitation link")}</Button>
            </div>
          )}
          {[true, false].map(accepted => {
            const rows = data.members.filter(member => !!member.acceptedAt === accepted);
            return (
              <div key={String(accepted)} className="space-y-2">
                <h3 className="font-semibold">{tt(accepted ? "Active and paused members" : "Pending invitations")}</h3>
                {!rows.length && <p className="text-sm text-muted-foreground">{tt(accepted ? "No members have joined yet." : "No pending invitations.")}</p>}
                {rows.map(member => (
                  <div key={member.id} className="flex flex-wrap items-center justify-between gap-2 border-t py-2">
                    <span className="break-all">{member.email} — {tt(!member.withinLimit ? "Over seat limit" : accepted ? "Accepted" : "Invited")}</span>
                    <div className="flex flex-wrap gap-2">
                      {!accepted && member.withinLimit && <Button variant="outline" onClick={() => void copyInvite(member.id)}>{tt("Copy invitation link")}</Button>}
                      <Button variant="outline" disabled={busy} onClick={() => {
                        if (window.confirm(tt(accepted ? "Remove this member from the plan?" : "Cancel this invitation?"))) void change("remove", member.id);
                      }}>{tt(accepted ? "Remove" : "Cancel invitation")}</Button>
                    </div>
                  </div>
                ))}
              </div>
            );
          })}
        </>
      )}
      {showBilling && (
        <div className="space-y-3 border-t pt-4">
          <Button variant="outline" disabled={busy} onClick={() => void manage()}>{tt("Manage billing")}</Button>
          {!!data?.limit && <form className="flex flex-wrap items-end gap-2" onSubmit={event => { event.preventDefault(); void change("quantity"); }}>
            <label>{tt("New total of additional members")}<input type="number" min={0} max={950} step={1}
              required value={quantity} onChange={event => setQuantity(event.target.value)}
              className="block rounded-md border bg-background p-2" /></label>
            <Button variant="outline" disabled={busy}>{tt("Confirm seat change")}</Button>
            <p className="w-full text-sm text-muted-foreground">{tt("Stripe prorates changes. Adding seats may charge your payment method immediately.")}</p>
          </form>}
        </div>
      )}
      {data?.membership && (
        <div className="flex flex-wrap items-center gap-2">
          <p>{data.membership.ownerName} — {tt(data.membership.active ? "Active membership" : "Inactive membership")}</p>
          <Button variant="outline" disabled={busy} onClick={() => void change("remove", data.membership?.id)}>{tt("Leave plan")}</Button>
        </div>
      )}
      {invitationId && data && !invitations.some(item => item.id === invitationId) && data.membership?.id !== invitationId && (
        <p role="status">{tt("This invitation is unavailable for the current account. Check that you signed in with the invited email.")}</p>
      )}
      {invitations.map(invite => (
        <div key={invite.id} className={`flex flex-wrap items-center gap-2 rounded-lg border p-3 ${invite.id === invitationId ? "border-primary" : ""}`}>
          <p>{tt("Plan invitation from {name}").replace("{name}", invite.ownerName)}</p>
          <Button disabled={busy} onClick={() => void change("accept", invite.id)}>{tt("Accept invitation")}</Button>
        </div>
      ))}
    </section>
  );
}
