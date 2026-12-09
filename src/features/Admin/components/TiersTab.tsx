// TiersTab — tiers list tab content for admin subscriptions
import { CreditCard } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { SubscriptionTierCard } from "./SubscriptionTierCard";
import type { SubscriptionTier } from "../types";
import { tt } from '@/components/languages/hardcodedTranslate';
import { useEffect, useState } from "react";
import { sendGetRequest } from "@/services/api";
import { isRetiredTier } from "../constants/subscriptions";
import { formatTierLabel } from "@/hooks/useSubscription";

interface Props {
  tiers: SubscriptionTier[];
  loading: boolean;
  counts?: Record<string, number>;
  onEdit: (tier: SubscriptionTier) => void;
  onDelete: (id: string) => void;
}

export function TiersTab({ tiers, loading, counts, onEdit, onDelete }: Props) {
  const [catalogue, setCatalogue] = useState<{
    plans: { id: string; price: number; includedMembers: number; extraPrice?: number; checkoutAvailable: boolean }[];
  }>();
  const [catalogueFailed, setCatalogueFailed] = useState(false);
  useEffect(() => {
    let active = true;
    void sendGetRequest<NonNullable<typeof catalogue>>("subscriptions", "study-plans").then(result => {
      if (!active) return;
      if (result.returnCode === 200 && result.returnData) setCatalogue(result.returnData);
      else setCatalogueFailed(true);
    }).catch(() => { if (active) setCatalogueFailed(true); });
    return () => { active = false; };
  }, []);
  const catalogueIds = new Set(catalogue?.plans.map(plan => `${plan.id}_monthly`));
  const otherTiers = tiers.filter(tier => !catalogueIds.has(tier.id));
  return (
    <>
      <Card className="border-border/50">
        <CardHeader><CardTitle className="text-base">{tt("Study Plans")}</CardTitle></CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-3">
          {!catalogue && <p role="status">{tt(catalogueFailed ? "Could not load the study plans" : "Loading study plans…")}</p>}
          {catalogue?.plans.map(plan => (
            <div key={plan.id} className="space-y-1 rounded-lg border p-4">
              <h3 className="font-semibold">{tt(formatTierLabel(`${plan.id}_monthly`))}</h3>
              <p className="font-medium">${(plan.price / 100).toFixed(2)} / {tt("month")}</p>
              <p>{tt("Included seats")}: {plan.includedMembers}</p>
              {plan.extraPrice !== undefined && <p>{tt("Additional seat per month")}: ${(plan.extraPrice / 100).toFixed(2)}</p>}
              {counts && <p>{tt("Subscribers")}: {counts[plan.id] ?? counts[`${plan.id}_monthly`] ?? 0}</p>}
              <p className="text-sm text-muted-foreground">{tt(plan.checkoutAvailable ? "Checkout available" : "Checkout unavailable")}</p>
            </div>
          ))}
        </CardContent>
      </Card>
    <Card className="border-border/50">
      <CardHeader>
        <CardTitle className="text-base">{tt("Other and retired tiers")} ({otherTiers.length})</CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        {loading ? (
          <div className="p-4 space-y-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-20 w-full rounded-lg" />
            ))}
          </div>
        ) : otherTiers.length === 0 ? (
          <div className="flex flex-col items-center py-16 text-center px-4">
            <CreditCard className="w-10 h-10 mb-3 text-muted-foreground/40" />
            <p className="font-medium">{tt("No tiers created yet")}</p>
            <p className="text-xs text-muted-foreground mt-1">{tt("Click \"Seed Defaults\" or create one manually")}</p>
          </div>
        ) : (
          <div className="divide-y divide-border/40">
            {otherTiers.map((tier) => (
              <SubscriptionTierCard
                key={tier.id}
                id={tier.id}
                name={tier.name}
                price={tier.price}
                interval={tier.interval}
                description={tier.description}
                features={tier.features}
                isActive={tier.isActive}
                retired={isRetiredTier(tier.id)}
                memberCount={counts?.[tier.id.replace(/_monthly$/, "")] ?? counts?.[tier.id]}
                onEdit={() => onEdit(tier)}
                onDelete={() => onDelete(tier.id)}
              />
            ))}
          </div>
        )}
      </CardContent>
    </Card>
    </>
  );
}
