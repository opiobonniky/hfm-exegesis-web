import type { SubscriptionsSummary } from "../types";
import { tt } from '@/components/languages/hardcodedTranslate';

interface Props {
  summary: SubscriptionsSummary | null;
  loading: boolean;
}

export function SubscriptionsSummaryCards({ summary, loading }: Props) {
  if (!summary) return null;

  const highlights = [
    { label: tt("Paid Subscribers"), count: summary.paid },
    { label: tt("Active"), count: summary.active },
    { label: tt("Expiring Soon"), count: summary.expiringSoon },
  ];
  const exceptions = [
    { label: tt("Suspended"), count: summary.suspended },
    { label: tt("Expired"), count: summary.expired },
    { label: tt("Out of Sync"), count: summary.outOfSync },
  ].filter(item => item.count);

  return (
    <section aria-label={tt("Subscription overview")} aria-busy={loading} className="rounded-xl border bg-card">
      <dl className="grid grid-cols-3">
        {highlights.map(({ label, count }) => (
          <div key={label} className="min-w-0 border-e px-3 py-3 last:border-e-0 sm:px-5">
            <dt className="text-xs text-muted-foreground sm:text-sm">{label}</dt>
            <dd className="mt-1 text-xl font-semibold tabular-nums sm:text-2xl">{count ?? 0}</dd>
          </div>
        ))}
      </dl>
      {exceptions.length > 0 && (
        <dl className="flex flex-wrap gap-x-5 gap-y-1 border-t px-3 py-2 text-xs text-muted-foreground sm:px-5">
          {exceptions.map(({ label, count }) => (
            <div key={label} className="flex items-baseline gap-1.5">
              <dt>{label}</dt>
              <dd className="font-medium tabular-nums text-foreground">{count}</dd>
            </div>
          ))}
        </dl>
      )}
    </section>
  );
}
