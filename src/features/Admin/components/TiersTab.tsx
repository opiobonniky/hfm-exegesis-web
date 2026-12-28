// TiersTab — tiers list tab content for admin subscriptions
import { ChevronDown, Plus, RefreshCw } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { SubscriptionTierCard } from "./SubscriptionTierCard";
import type { SubscriptionTier } from "../types";
import { tt } from "@/components/languages/hardcodedTranslate";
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

export function TiersTab({
  tiers,
  loading,
  counts,
  seeding,
  onSeed,
  onCreate,
  onEdit,
  onDelete,
}: Props) {
  const { lang } = useLanguage();
  const [catalogue, setCatalogue] = useState<StudyPlanCatalogue>();
  const [catalogueFailed, setCatalogueFailed] = useState(false);
  useEffect(() => {
    let active = true;
    void sendGetRequest<StudyPlanCatalogue>("subscriptions", "study-plans")
      .then((result) => {
        if (!active) return;
        if (result.returnCode === 200 && result.returnData)
          setCatalogue(result.returnData);
        else setCatalogueFailed(true);
      })
      .catch(() => {
        if (active) setCatalogueFailed(true);
      });
    return () => {
      active = false;
    };
  }, []);
  const catalogueIds = new Set([
    ...(catalogue?.plans.map((plan) => `${plan.id}_monthly`) ?? []),
    ...(catalogue?.annualPlans?.map((plan) => plan.id) ?? []),
  ]);
  const otherTiers = tiers.filter((tier) => !catalogueIds.has(tier.id));
  const money = (cents: number) =>
    displayNumber(cents / 100, lang, { style: "currency", currency: "USD" });

  return (
    <>
      <section aria-labelledby="study-plan-heading" className="space-y-3">
        <h3 id="study-plan-heading" className="text-base font-semibold">
          {tt("Study Plans")}
        </h3>
        {!catalogue && (
          <p role="status" className="text-sm text-muted-foreground">
            {tt(
              catalogueFailed
                ? "Could not load the study plans"
                : "Loading study plans…",
            )}
          </p>
        )}
        <div className="grid gap-3 lg:grid-cols-3">
          {catalogue?.plans.map((plan) => {
            const annual = catalogue.annualPlans?.find(
              (item) => item.id === plan.id,
            );
            return (
              <Card key={plan.id} className="min-w-0">
                <CardHeader className="space-y-2 p-4">
                  <CardTitle className="text-base">
                    {tt(formatTierLabel(`${plan.id}_monthly`))}
                  </CardTitle>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                    <Badge variant="secondary">
                      {tt("Included seats")}: {plan.includedMembers}
                    </Badge>
                    {counts && (
                      <span>
                        {tt("Subscribers")}:{" "}
                        {counts[plan.id] ?? counts[`${plan.id}_monthly`] ?? 0}
                      </span>
                    )}
                  </div>
                </CardHeader>
                <CardContent className="grid grid-cols-2 gap-x-3 border-t p-4">
                  {[
                    { label: tt("Monthly"), price: plan },
                    { label: tt("Annual"), price: annual },
                  ].map(({ label, price }) => (
                    <div key={label} className="space-y-1">
                      <p className="text-xs text-muted-foreground">{label}</p>
                      <p className="text-lg font-semibold tabular-nums">
                        {price ? money(price.price) : "—"}
                      </p>
                      {price?.extraPrice !== undefined && (
                        <p className="text-xs text-muted-foreground">
                          {tt("{price} per extra seat").replace(
                            "{price}",
                            money(price.extraPrice),
                          )}
                        </p>
                      )}
                      <p className="text-xs text-muted-foreground">
                        {tt(
                          price?.checkoutAvailable
                            ? "Checkout available"
                            : "Checkout unavailable",
                        )}
                      </p>
                    </div>
                  ))}
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>
    </>
  );
}
