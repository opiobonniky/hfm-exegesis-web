import { useState } from "react";
import { Ellipsis, RefreshCw, Search, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { tt } from "@/components/languages/hardcodedTranslate";
import { cn } from "@/lib/utils";
import { formatTierLabel } from "@/hooks/useSubscription";
import { isRetiredTier, SUBSCRIPTION_TIER_OPTIONS } from "../constants/subscriptions";
import { formatReadableDate } from "../utils";
import type { SubscribedUser } from "../types";

interface Props {
  subscribers: SubscribedUser[];
  loading: boolean;
  loadFailed?: boolean;
  onRefresh: () => void;
  onSuspend: (sub: SubscribedUser) => void;
  onManage: (sub: SubscribedUser) => void;
  onRefund: (sub: SubscribedUser) => void;
  onHistory: (sub: SubscribedUser) => void;
}

const statusStyles = {
  suspended: "border-destructive/20 bg-destructive/10 text-destructive",
  expired: "border-amber-600/20 bg-amber-500/10 text-amber-800 dark:text-amber-300",
  active: "border-emerald-600/20 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300",
};

export function SubscribersTable({
  subscribers, loading, loadFailed, onRefresh, onSuspend, onManage, onRefund, onHistory,
}: Props) {
  const [planFilter, setPlanFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [search, setSearch] = useState("");

  const needle = search.trim().toLowerCase();
  const visible = subscribers.filter(sub => {
    const matchesPlan = planFilter === "all" ||
      (planFilter === "retired" ? isRetiredTier(sub.subscriptionTier) : sub.subscriptionTier === planFilter);
    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "active" && !sub.isSuspended && !sub.isExpired) ||
      (statusFilter === "suspended" && sub.isSuspended) ||
      (statusFilter === "expired" && !!sub.isExpired && !sub.isSuspended) ||
      (statusFilter === "out_of_sync" && sub.outOfSync);
    const nameAndEmail = `${sub.firstName ?? ""} ${sub.lastName ?? ""} ${sub.email ?? ""}`;
    return matchesPlan && matchesStatus && nameAndEmail.toLowerCase().includes(needle);
  });

  return (
    <Card className="min-w-0" aria-busy={loading}>
      <CardHeader className="gap-4 p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <CardTitle className="flex items-center gap-2 text-base">
            {tt("Subscribers")}
            {!loading && !loadFailed && <Badge variant="secondary" className="tabular-nums">
              {visible.length === subscribers.length ? subscribers.length : `${visible.length} / ${subscribers.length}`}
            </Badge>}
          </CardTitle>
          <Button variant="ghost" size="sm" onClick={onRefresh} disabled={loading} className="gap-1.5">
            <RefreshCw className={cn("size-4", loading && "animate-spin")} aria-hidden="true" />
            {tt("Refresh")}
          </Button>
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-[minmax(0,1fr)_auto_auto]">
          <div className="relative col-span-2 sm:col-span-1">
            <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <Input value={search} onChange={event => setSearch(event.target.value)}
              placeholder={tt("Search name or email")} aria-label={tt("Search subscribers by name or email")} className="ps-9" />
          </div>
          <select aria-label={tt("Filter by plan")} className="h-10 min-w-0 rounded-md border bg-background px-2 text-sm"
            value={planFilter} onChange={event => setPlanFilter(event.target.value)}>
            <option value="all">{tt("All plans")}</option>
            {SUBSCRIPTION_TIER_OPTIONS.map(tier => <option key={tier} value={tier}>{tt(formatTierLabel(tier))}</option>)}
            <option value="retired">{tt("Retired plans")}</option>
          </select>
          <select aria-label={tt("Filter by status")} className="h-10 min-w-0 rounded-md border bg-background px-2 text-sm"
            value={statusFilter} onChange={event => setStatusFilter(event.target.value)}>
            <option value="all">{tt("All statuses")}</option>
            <option value="active">{tt("Active")}</option>
            <option value="suspended">{tt("Suspended")}</option>
            <option value="expired">{tt("Expired")}</option>
            <option value="out_of_sync">{tt("Out of sync")}</option>
          </select>
        </div>
      </CardHeader>

      <CardContent className="border-t p-0">
        {loadFailed && <p role="alert" className="px-4 pt-4 text-sm text-destructive">
          {tt("Failed to load subscribers. Use Refresh to try again.")}
        </p>}
        {loading && subscribers.length === 0 ? (
          <div className="space-y-2 p-4">
            {[1, 2, 3].map(row => <Skeleton key={row} className="h-12 w-full rounded-md" />)}
          </div>
        ) : visible.length === 0 ? (
          !loadFailed && <div className="flex flex-col items-center gap-2 px-4 py-10 text-center">
            <Users className="size-7 text-muted-foreground" aria-hidden="true" />
            <p className="text-sm font-medium">{tt(subscribers.length ? "No matching subscribers" : "No subscribers yet")}</p>
          </div>
        ) : (
          <Table className="table-fixed md:table-auto">
            <TableHeader>
              <TableRow className="bg-muted/40">
                <TableHead className="ps-4">{tt("Subscriber")}</TableHead>
                <TableHead className="hidden md:table-cell">{tt("Plan")}</TableHead>
                <TableHead className="hidden md:table-cell">{tt("Status")}</TableHead>
                <TableHead className="hidden md:table-cell">{tt("Expires")}</TableHead>
                <TableHead className="w-16 pe-4 text-end"><span className="sr-only">{tt("Actions")}</span></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {visible.map(sub => {
                const name = `${sub.firstName ?? ""} ${sub.lastName ?? ""}`.trim() || sub.email || tt("Unknown subscriber");
                const statusKey = sub.isSuspended ? "suspended" : sub.isExpired ? "expired" : "active";
                const status = <Badge variant="outline" className={statusStyles[statusKey]}>
                  {tt(sub.isSuspended ? "Suspended" : sub.isExpired ? "Expired" : "Active")}
                </Badge>;
                const plan = <span className="font-medium">{tt(formatTierLabel(sub.subscriptionTier))}</span>;
                const expiry = formatReadableDate(sub.accessExpiresAt);
                return (
                  <TableRow key={sub.stripeSubscriptionId ?? sub.stripeCustomerId ?? sub.id}>
                    <TableCell className="py-3 ps-4 align-top">
                      <p className="break-words font-medium">{name}</p>
                      {name !== sub.email && <p className="break-all text-xs text-muted-foreground">{sub.email}</p>}
                      {sub.createdOn && <p className="mt-1 hidden text-xs text-muted-foreground md:block">
                        {tt("Joined")}: {formatReadableDate(sub.createdOn)}
                      </p>}
                      <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs md:hidden">
                        {plan}
                        {status}
                        {isRetiredTier(sub.subscriptionTier) && <span>{tt("Retired")}</span>}
                        {!!sub.subscriptionSeatLimit && <span>{tt("Seat limit")}: {sub.subscriptionSeatLimit}</span>}
                        {sub.accessExpiresAt && <span className="text-muted-foreground">{tt("Expires")}: {expiry}</span>}
                        {sub.outOfSync && <span className="text-muted-foreground">{tt("Out of sync")}</span>}
                      </div>
                    </TableCell>
                    <TableCell className="hidden align-top md:table-cell">
                      {plan}
                      {isRetiredTier(sub.subscriptionTier) && <Badge variant="secondary" className="ms-1">{tt("Retired")}</Badge>}
                      {!!sub.subscriptionSeatLimit && <p className="text-xs text-muted-foreground">
                        {tt("Seat limit")}: {sub.subscriptionSeatLimit}
                      </p>}
                    </TableCell>
                    <TableCell className="hidden align-top md:table-cell">
                      {status}
                      {sub.outOfSync && <p className="mt-1 text-xs text-muted-foreground">{tt("Out of sync")}</p>}
                    </TableCell>
                    <TableCell className="hidden align-top text-muted-foreground md:table-cell">{expiry}</TableCell>
                    <TableCell className="pe-4 text-end align-top">
                      {sub.id && sub.source === "db" && <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" aria-label={tt("Actions for {name}").replace("{name}", name)}>
                            <Ellipsis className="size-4" aria-hidden="true" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onSelect={() => onManage(sub)}>{tt("Manage subscription")}</DropdownMenuItem>
                          <DropdownMenuItem onSelect={() => onHistory(sub)}>{tt("View subscription history")}</DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem onSelect={() => onSuspend(sub)}>{tt(sub.isSuspended ? "Unsuspend" : "Suspend")}</DropdownMenuItem>
                          <DropdownMenuItem className="text-destructive" onSelect={() => onRefund(sub)}>{tt("Refund & cancel")}</DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}
