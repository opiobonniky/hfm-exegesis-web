import { Skeleton } from "@/components/ui/skeleton";
import { tt } from "@/components/languages/hardcodedTranslate";

const blocks = "motion-reduce:animate-none";
const card = "rounded-xl border bg-card p-3";

export function AdminDashboardSkeleton() {
  return (
    <div role="status" className="flex min-h-full flex-col bg-background p-3 sm:p-4 lg:px-6 lg:py-2 xl:py-4">
      <span className="sr-only">{tt("Loading dashboard…")}</span>
      <div aria-hidden="true" className="mx-auto flex w-full max-w-[1600px] flex-col gap-3 lg:flex-1 lg:gap-2 xl:gap-3">
        <div className="flex flex-wrap items-end justify-between gap-2 border-b pb-3">
          <div className="space-y-1">
            <Skeleton className={`${blocks} h-7 w-36`} />
            <Skeleton className={`${blocks} h-5 w-44`} />
          </div>
          <Skeleton className={`${blocks} h-7 w-32`} />
        </div>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {Array.from({ length: 4 }, (_, index) => (
            <div key={index} className={`${card} space-y-1`}>
              <div className="flex justify-between gap-2">
                <Skeleton className={`${blocks} h-4 w-20 max-w-full`} />
                <Skeleton className={`${blocks} h-4 w-4 shrink-0`} />
              </div>
              <Skeleton className={`${blocks} h-8 w-10`} />
            </div>
          ))}
        </div>
        <div className="grid gap-3 lg:flex-1 lg:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)]">
          <div className={`${card} flex flex-col gap-3 sm:p-4`}>
            <Skeleton className={`${blocks} h-8 w-36`} />
            <div className="grid grid-cols-3 gap-2">
              {[0, 1, 2].map(item => <Skeleton key={item} className={`${blocks} h-10`} />)}
            </div>
            <Skeleton className={`${blocks} min-h-28 flex-1`} />
          </div>
          <div className={`${card} flex flex-col gap-2 sm:p-4`}>
            <Skeleton className={`${blocks} h-8 w-32`} />
            {[0, 1, 2].map(item => <Skeleton key={item} className={`${blocks} min-h-9 flex-1`} />)}
          </div>
        </div>
        <div className="overflow-hidden rounded-xl border bg-card">
          <div className="border-b px-3 py-2"><Skeleton className={`${blocks} h-8 w-40`} /></div>
          <div className="grid gap-px bg-border sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }, (_, index) => (
              <div key={index} className="flex min-h-12 items-center gap-2 bg-card px-3 py-2">
                <Skeleton className={`${blocks} h-8 w-8 shrink-0 rounded-lg`} />
                <div className="flex-1 space-y-1">
                  <Skeleton className={`${blocks} h-3 w-24 max-w-full`} />
                  <Skeleton className={`${blocks} h-3 w-40 max-w-full`} />
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="flex flex-col gap-2 rounded-xl border bg-card p-2.5 lg:flex-row lg:items-center">
          <Skeleton className={`${blocks} h-5 w-28 shrink-0`} />
          <div className="grid flex-1 grid-cols-2 gap-1.5 sm:grid-cols-3 lg:grid-cols-6">
            {Array.from({ length: 6 }, (_, index) => <Skeleton key={index} className={`${blocks} h-12 rounded-lg`} />)}
          </div>
        </div>
      </div>
    </div>
  );
}
