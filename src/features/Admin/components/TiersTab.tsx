// TiersTab — tiers list tab content for admin subscriptions
import { ChevronDown, Plus, RefreshCw } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { SubscriptionTierCard } from "./SubscriptionTierCard";
import type { SubscriptionTier } from "../types";
import { tt } from '@/components/languages/hardcodedTranslate';
import { useEffect, useState } from "react";
import { sendGetRequest } from "@/services/api";
import { isRetiredTier } from "../constants/subscriptions";
import { formatTierLabel } from "@/hooks/useSubscription";
import { useLanguage } from "@/components/languages/languageProvider";
import { displayNumber } from "@/services/numberLocale/format";
import type { StudyPlanCatalogue } from "@/features/Subscription/types";
import { cn } from "@/lib/utils";

interface Props {
  tiers: SubscriptionTier[];
  loading: boolean;
  counts?: Record<string, number>;
  seeding: boolean;
  onSeed: () => void;
  onCreate: () => void;
  onEdit: (tier: SubscriptionTier) => void;
  onDelete: (id: string) => void;
}

export function TiersTab({ tiers, loading, counts, seeding, onSeed, onCreate, onEdit, onDelete }: Props) {
  const { lang } = useLanguage();
  const [catalogue, setCatalogue] = useState<StudyPlanCatalogue>();
  const [catalogueFailed, setCatalogueFailed] = useState(false);
  useEffect(() => {
    let active = true;
    void sendGetRequest<StudyPlanCatalogue>("subscriptions", "study-plans").then(result => {
      if (!active) return;
      if (result.returnCode === 200 && result.returnData) setCatalogue(result.returnData);
      else setCatalogueFailed(true);
    }).catch(() => { if (active) setCatalogueFailed(true); });
    return () => { active = false; };
  }, []);
  const catalogueIds = new Set([
    ...(catalogue?.plans.map(plan => `${plan.id}_monthly`) ?? []),
    ...(catalogue?.annualPlans?.map(plan => plan.id) ?? []),
  ]);
  const otherTiers = tiers.filter(tier => !catalogueIds.has(tier.id));
  const money = (cents: number) => displayNumber(cents / 100, lang, { style: "currency", currency: "USD" });

  return (
    <>
      <section aria-labelledby="study-plan-heading" className="space-y-3">
        <h3 id="study-plan-heading" className="text-base font-semibold">{tt("Study Plans")}</h3>
        {!catalogue && <p role="status" className="text-sm text-muted-foreground">
          {tt(catalogueFailed ? "Could not load the study plans" : "Loading study plans…")}
        </p>}
        <div className="grid gap-3 lg:grid-cols-3">
          {catalogue?.plans.map(plan => {
            const annual = catalogue.annualPlans?.find(item => item.id === plan.id);
            return (
              <Card key={plan.id} className="min-w-0">
                <CardHeader className="space-y-2 p-4">
                  <CardTitle className="text-base">{tt(formatTierLabel(`${plan.id}_monthly`))}</CardTitle>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                    <Badge variant="secondary">{tt("Included seats")}: {plan.includedMembers}</Badge>
                    {counts && <span>{tt("Subscribers")}: {counts[plan.id] ?? counts[`${plan.id}_monthly`] ?? 0}</span>}
                  </div>
                </CardHeader>
                <CardContent className="grid grid-cols-2 gap-x-3 border-t p-4">
                  {[{ label: tt("Monthly"), price: plan }, { label: tt("Annual"), price: annual }].map(({ label, price }) => (
                    <div key={label} className="space-y-1">
                      <p className="text-xs text-muted-foreground">{label}</p>
                      <p className="text-lg font-semibold tabular-nums">{price ? money(price.price) : "—"}</p>
                      {price?.extraPrice !== undefined && <p className="text-xs text-muted-foreground">
                        {tt("{price} per extra seat").replace("{price}", money(price.extraPrice))}
                      </p>}
                      <p className="text-xs text-muted-foreground">
                        {tt(price?.checkoutAvailable ? "Checkout available" : "Checkout unavailable")}
                      </p>
                    </div>
                  ))}
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>
      <details className="group rounded-xl border bg-card">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-2 rounded-xl p-4 text-sm font-medium">
          <span>{tt("Other and retired tiers")} ({otherTiers.length})</span>
          <ChevronDown className="size-4 text-muted-foreground group-open:rotate-180" aria-hidden="true" />
        </summary>
        <div className="flex flex-wrap gap-2 border-t px-4 py-3">
          <Button variant="outline" size="sm" disabled={seeding} onClick={onSeed} className="gap-2">
            <RefreshCw className={cn("size-4", seeding && "animate-spin")} aria-hidden="true" />{tt("Seed Defaults")}
          </Button>
          <Button size="sm" onClick={onCreate} className="gap-2">
            <Plus className="size-4" aria-hidden="true" />{tt("New Tier")}
          </Button>
        </div>
        {loading ? (
          <div className="p-4 space-y-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-20 w-full rounded-lg" />
            ))}
          </div>
        ) : otherTiers.length === 0 ? (
          <p className="px-4 pb-4 text-sm text-muted-foreground">{tt("No other tiers configured.")}</p>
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
      </details>
    </>
  );
}
