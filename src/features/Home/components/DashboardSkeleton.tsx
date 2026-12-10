// DashboardSkeleton — loading skeleton for UserDashboard
export function DashboardSkeleton() {
  return (
    <div aria-hidden="true" className="min-h-full animate-pulse bg-[#f3f0e8] [container-type:inline-size] motion-reduce:animate-none dark:bg-[#0d141b]">
      <div className="border-b border-[#d8d2c4] bg-[#faf8f2] pb-5 dark:border-white/10 dark:bg-[#111b24]">
        <div className="mx-auto max-w-7xl space-y-4 px-[clamp(.75rem,3cqi,2rem)] pt-3">
          <div className="flex items-center gap-2.5">
            <div className="size-9 rounded-full bg-muted sm:size-11" />
            <div className="space-y-2"><div className="h-3 w-24 rounded bg-muted" /><div className="h-5 w-32 rounded bg-muted" /></div>
          </div>
          <div className="grid gap-3 [@container(min-width:44rem)]:grid-cols-2"><div className="h-24 rounded-xl bg-muted" /><div className="h-28 rounded-2xl bg-muted" /></div>
        </div>
      </div>
      <div className="mx-auto max-w-7xl space-y-5 px-[clamp(.75rem,3cqi,2rem)] py-5">
        <div className="grid grid-cols-2 gap-2.5 [@container(min-width:32rem)]:grid-cols-3 [@container(min-width:48rem)]:grid-cols-5 [@container(min-width:48rem)]:gap-3">
          {Array.from({ length: 5 }).map((_, i) => <div key={i} className="h-28 rounded-xl bg-muted last:col-span-2 [@container(min-width:48rem)]:last:col-span-1" />)}
        </div>
        <div className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl bg-border [@container(min-width:30rem)]:grid-cols-5">{Array.from({ length: 5 }).map((_, i) => <div key={i} className="h-14 bg-muted last:col-span-2 [@container(min-width:30rem)]:h-20 [@container(min-width:30rem)]:last:col-span-1 [@container(min-width:42rem)]:h-16" />)}</div>
        <div className="grid gap-5 [@container(min-width:55rem)]:grid-cols-[minmax(0,1fr)_minmax(16rem,21rem)]"><div className="h-56 rounded-2xl bg-muted" /><div className="h-36 rounded-2xl bg-muted" /></div>
      </div>
    </div>
  );
}
