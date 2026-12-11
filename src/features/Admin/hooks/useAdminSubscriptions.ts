// useAdminSubscriptions — all state, effects, and logic for AdminSubscriptions page
import { useState, useEffect, useCallback, useRef } from "react";
import { useToast } from "@/hooks/use-toast";
import { adminApi } from "../services/adminApi";
import type { SubscriptionTier, SubscribedUser, SubscriptionsSummary } from "../types";
import { tt } from '@/components/languages/hardcodedTranslate';

export function useAdminSubscriptions() {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("subscribers");
  // Tiers
  const [tiers, setTiers] = useState<SubscriptionTier[]>([]);
  const [tiersLoading, setTiersLoading] = useState(true);
  const [tierDialog, setTierDialog] = useState(false);
  const [tierForm, setTierForm] = useState<Record<string, any>>({});
  const [tierSaving, setTierSaving] = useState(false);
  const [deleteTier, setDeleteTier] = useState<string | null>(null);
  const [seeding, setSeeding] = useState(false);
  // Subscribers
  const [subscribers, setSubscribers] = useState<SubscribedUser[]>([]);
  const [subsLoading, setSubsLoading] = useState(true);
  const [subsFailed, setSubsFailed] = useState(false);
  const subscribersRequest = useRef(0);
  const [summary, setSummary] = useState<SubscriptionsSummary | null>(null);
  const [suspendDialog, setSuspendDialog] = useState<SubscribedUser | null>(null);
  const [suspendLoading, setSuspendLoading] = useState(false);
  const [manageDialog, setManageDialog] = useState<SubscribedUser | null>(null);
  const [manageLoading, setManageLoading] = useState(false);
  const [refundDialog, setRefundDialog] = useState<SubscribedUser | null>(null);
  const [refundLoading, setRefundLoading] = useState(false);
  const [historyUser, setHistoryDialog] = useState<SubscribedUser | null>(null);

  const loadTiers = useCallback(async () => {
    setTiersLoading(true);
    try {
      const res = await adminApi.request("admin", "subscription-tiers/list", {});
      if (res?.returnCode === 200 && res?.returnData?.tiers) setTiers(res.returnData.tiers);
    } catch { toast({ title: tt("Failed to load tiers"), variant: "destructive" }); }
    finally { setTiersLoading(false); }
  }, [toast]);

  const loadSubscribers = useCallback(async () => {
    const request = ++subscribersRequest.current;
    setSubsLoading(true);
    setSubsFailed(false);
    try {
      const res = await adminApi.request("admin", "get-subscriptions-users", {});
      if (request !== subscribersRequest.current) return;
      if (res?.returnCode !== 200 || !res.returnData) throw new Error("Could not load subscribers");
      setSubscribers(res.returnData.subscribedUsers ?? []);
      setSummary(res.returnData.summary ?? null);
    } catch {
      if (request === subscribersRequest.current) setSubsFailed(true);
    } finally {
      if (request === subscribersRequest.current) setSubsLoading(false);
    }
  }, []);

  useEffect(() => { loadTiers(); }, [loadTiers]);
  useEffect(() => {
    if (activeTab !== "subscribers") return;
    void loadSubscribers();
    const onVisible = () => {
      if (document.visibilityState === "visible") void loadSubscribers();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [activeTab, loadSubscribers]);

  const openCreateTier = useCallback(() => {
    setTierForm({ name: "", description: "", price: 0, currency: "usd", interval: "month", features: "", isActive: true, sortOrder: 0 });
    setTierDialog(true);
  }, []);

  const openEditTier = useCallback((tier: SubscriptionTier) => {
    setTierForm({ ...tier, features: Array.isArray(tier.features) ? tier.features.join("\n") : "" });
    setTierDialog(true);
  }, []);

  const saveTier = useCallback(async () => {
    if (!tierForm.name?.trim()) { toast({ title: tt("Name is required"), variant: "destructive" }); return; }
    setTierSaving(true);
    try {
      const payload = { ...tierForm, features: tierForm.features ? tierForm.features.split("\n").map((f: string) => f.trim()).filter(Boolean) : [] };
      const res = tierForm.id
        ? await adminApi.request("admin", "subscription-tiers/update", payload)
        : await adminApi.request("admin", "subscription-tiers/create", payload);
      if (res?.returnCode === 200) { toast({ title: tierForm.id ? "Tier updated" : "Tier created" }); setTierDialog(false); loadTiers(); }
      else { toast({ title: tt("Failed"), description: res?.returnMessage, variant: "destructive" }); }
    } catch { toast({ title: tt("Error saving tier"), variant: "destructive" }); }
    finally { setTierSaving(false); }
  }, [tierForm, toast, loadTiers]);

  const confirmDeleteTier = useCallback(async () => {
    if (!deleteTier) return;
    try {
      const res = await adminApi.request("admin", "subscription-tiers/delete", { id: deleteTier });
      if (res?.returnCode === 200) { toast({ title: tt("Tier deleted") }); setDeleteTier(null); loadTiers(); }
    } catch { toast({ title: tt("Delete failed"), variant: "destructive" }); }
  }, [deleteTier, toast, loadTiers]);

  const handleSeed = useCallback(async () => {
    setSeeding(true);
    try {
      const res = await adminApi.request("admin", "subscription-tiers/seed", {});
      if (res?.returnCode === 200) { toast({ title: tt("Default tiers seeded") }); loadTiers(); }
    } catch { toast({ title: tt("Seed failed"), variant: "destructive" }); }
    finally { setSeeding(false); }
  }, [toast, loadTiers]);

  const toggleSuspend = useCallback(async () => {
    if (!suspendDialog) return;
    setSuspendLoading(true);
    try {
      const res = await adminApi.request("admin", "subscriptions/suspend", { userId: suspendDialog.id, suspend: !suspendDialog.isSuspended });
      if (res?.returnCode === 200) { toast({ title: suspendDialog.isSuspended ? "User unsuspended" : "User suspended" }); setSuspendDialog(null); loadSubscribers(); }
    } catch { toast({ title: tt("Failed to update"), variant: "destructive" }); }
    finally { setSuspendLoading(false); }
  }, [suspendDialog, toast, loadSubscribers]);

  const saveManage = useCallback(async (data: { subscriptionTier: string; accessExpiresAt?: string | null }) => {
    if (!manageDialog) return;
    setManageLoading(true);
    try {
      const res = await adminApi.request("admin", "subscriptions/update-user", {
        userId: manageDialog.id,
        ...data,
      });
      if (res?.returnCode === 200) { toast({ title: tt("Subscription updated") }); setManageDialog(null); loadSubscribers(); }
      else { toast({ title: tt("Update failed"), description: res?.returnMessage, variant: "destructive" }); }
    } catch { toast({ title: tt("Error updating subscription"), variant: "destructive" }); }
    finally { setManageLoading(false); }
  }, [manageDialog, toast, loadSubscribers]);

  const confirmRefund = useCallback(async (reason: string) => {
    if (!refundDialog) return;
    setRefundLoading(true);
    try {
      const res = await adminApi.request("admin", "subscriptions/refund", { userId: refundDialog.id, reason });
      if (res?.returnCode === 200) { toast({ title: tt("Refund processed"), description: tt("Subscription cancelled") }); setRefundDialog(null); loadSubscribers(); }
      else { toast({ title: tt("Refund failed"), description: res?.returnMessage, variant: "destructive" }); }
    } catch { toast({ title: tt("Error processing refund"), variant: "destructive" }); }
    finally { setRefundLoading(false); }
  }, [refundDialog, toast, loadSubscribers]);

  return {
    data: {
      activeTab, tiers, tiersLoading, tierDialog, tierForm, tierSaving, deleteTier, seeding,
      subscribers, subsLoading, subsFailed, summary, suspendDialog, suspendLoading,
      manageDialog, manageLoading, refundDialog, refundLoading, historyUser,
    },
    actions: {
      setActiveTab, setTierDialog, setTierForm, setDeleteTier, setSuspendDialog,
      setManageDialog, saveManage, setRefundDialog, confirmRefund, openCreateTier,
      openEditTier, saveTier, confirmDeleteTier, handleSeed, toggleSuspend,
      loadTiers, loadSubscribers, setHistoryDialog,
    },
  };
}
