// SubscribersTable — subscribers list tab content for admin subscriptions
import { Users, RefreshCw, Ban, RotateCcw, Loader2, Settings2, Undo2, History, Search, AlertTriangle, CloudDownload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { formatReadableDate } from "../utils";
import type { SubscribedUser } from "../types";
import { tt } from '@/components/languages/hardcodedTranslate';
import { useState } from "react";
import { isRetiredTier, SUBSCRIPTION_TIER_OPTIONS } from "../constants/subscriptions";
import { formatTierLabel } from "@/hooks/useSubscription";

interface Props {
  subscribers: SubscribedUser[];
  loading: boolean;
  syncing: boolean;
  onRefresh: () => void;
  onSyncStripe: () => void;
  onSuspend: (sub: SubscribedUser) => void;
  onManage: (sub: SubscribedUser) => void;
  onRefund: (sub: SubscribedUser) => void;
  onHistory: (sub: SubscribedUser) => void;
}

export function SubscribersTable({
  subscribers,
  loading,
  syncing,
  onRefresh,
  onSyncStripe,
  onSuspend,
  onManage,
  onRefund,
  onHistory,
}: Props) {
  const [planFilter, setPlanFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [search, setSearch] = useState("");

  const needle = search.trim().toLowerCase();
  const visible = subscribers.filter(sub => {
    const matchesPlan = planFilter === "all" ||
      (planFilter === "retired" ? isRetiredTier(sub.subscriptionTier) : sub.subscriptionTier === planFilter);
    if (!matchesPlan) return false;

    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "active" && !sub.isSuspended && !sub.isExpired) ||
      (statusFilter === "suspended" && sub.isSuspended) ||
      (statusFilter === "expired" && !!sub.isExpired && !sub.isSuspended) ||
      (statusFilter === "out_of_sync" && sub.outOfSync);
    if (!matchesStatus) return false;

    if (!needle) return true;
    return `${sub.firstName ?? ""} ${sub.lastName ?? ""} ${sub.email ?? ""}`.toLowerCase().includes(needle);
  });
  return (
    <Card className="border-border/50">
      <CardHeader className="pb-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <CardTitle className="text-base">
            {tt("Subscribers")} <span className="text-muted-foreground font-normal">({visible.length}/{subscribers.length})</span>
          </CardTitle>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="pointer-events-none absolute start-2 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={event => setSearch(event.target.value)}
                placeholder={tt("Search name or email")}
                aria-label={tt("Search subscribers by name or email")}
                className="h-8 w-48 ps-8 text-sm"
              />
            </div>
            <select aria-label={tt("Filter by plan")} className="h-8 rounded-md border bg-background px-2 text-sm"
              value={planFilter} onChange={event => setPlanFilter(event.target.value)}>
              <option value="all">{tt("All plans")}</option>
              {SUBSCRIPTION_TIER_OPTIONS.map(tier => <option key={tier} value={tier}>{tt(formatTierLabel(tier))}</option>)}
              <option value="retired">{tt("Retired plans")}</option>
            </select>
            <select aria-label={tt("Filter by status")} className="h-8 rounded-md border bg-background px-2 text-sm"
              value={statusFilter} onChange={event => setStatusFilter(event.target.value)}>
              <option value="all">{tt("All statuses")}</option>
              <option value="active">{tt("Active")}</option>
              <option value="suspended">{tt("Suspended")}</option>
              <option value="expired">{tt("Expired")}</option>
              <option value="out_of_sync">{tt("Out of sync")}</option>
            </select>
            <Button
              variant="outline"
              size="sm"
              onClick={onRefresh}
              disabled={loading}
              title={tt("Reload this list without changing any data")}
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin mr-1" />
              ) : (
                <RefreshCw className="w-4 h-4 mr-1" />
              )}{tt("Refresh")}</Button>
            <Button
              variant="outline"
              size="sm"
              onClick={onSyncStripe}
              disabled={syncing}
              title={tt("Writes Stripe subscription, tier, and expiry data into the database")}
            >
              {syncing ? (
                <Loader2 className="w-4 h-4 animate-spin mr-1" />
              ) : (
                <CloudDownload className="w-4 h-4 mr-1" />
              )}{tt("Sync Stripe")}</Button>
          </div>
        </div>
      </CardHeader>
      <div className="mx-4 mb-3 flex items-start gap-2 rounded-lg border border-amber-200/60 bg-amber-50/50 p-2.5 text-xs text-amber-800 dark:border-amber-900/40 dark:bg-amber-950/20 dark:text-amber-300">
        <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
        <p>
          {tt("Refresh only reloads this list. Sync Stripe writes Stripe subscription links, tiers, and expiry dates into the database, so review the result before making manual changes.")}
        </p>
      </div>
      <CardContent className="p-0">
        {loading ? (
          <div className="p-4 space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-16 w-full rounded-lg" />
            ))}
          </div>
        ) : visible.length === 0 ? (
          <div className="flex flex-col items-center py-16 text-center px-4">
            <Users className="w-10 h-10 mb-3 text-muted-foreground/40" />
            <p className="font-medium">{tt("No matching subscribers")}</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/30">
                  <TableHead>{tt("User")}</TableHead>
                  <TableHead>{tt("Tier")}</TableHead>
                  <TableHead>{tt("Expires")}</TableHead>
                  <TableHead>{tt("Status")}</TableHead>
                  <TableHead>{tt("Source")}</TableHead>
                  <TableHead className="text-right">{tt("Actions")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {visible.map((sub) => (
                  <TableRow
                    key={sub.id}
                    className={cn(
                      "border-border/40",
                      sub.outOfSync && "bg-amber-50/30 dark:bg-amber-950/10",
                    )}
                  >
                    <TableCell>
                      <div className="font-medium text-sm">
                        {sub.firstName} {sub.lastName}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {sub.email}
                      </div>
                      <div className="text-[10px] text-muted-foreground/70 mt-0.5">{tt("Joined")}{formatReadableDate(sub.createdOn)}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="text-[10px] capitalize">
                        {tt(formatTierLabel(sub.subscriptionTier))}
                      </Badge>
                      {isRetiredTier(sub.subscriptionTier) && <Badge variant="secondary" className="ms-1">{tt("Retired")}</Badge>}
                      {!!sub.subscriptionSeatLimit && <p className="mt-1 text-xs text-muted-foreground">
                        {tt("Seat limit")}: {sub.subscriptionSeatLimit}
                      </p>}
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {formatReadableDate(sub.accessExpiresAt)}
                    </TableCell>
                    <TableCell>
                      {sub.isSuspended ? (
                        <Badge
                          variant="outline"
                          className="text-[10px] bg-red-50 text-red-700 border-red-200 dark:bg-red-950/30 dark:text-red-400 dark:border-red-800/40"
                        >{tt("Suspended")}</Badge>
                      ) : sub.isExpired ? (
                        <Badge
                          variant="outline"
                          className="text-[10px] bg-orange-50 text-orange-700 border-orange-200 dark:bg-orange-950/30 dark:text-orange-400 dark:border-orange-800/40"
                        >{tt("Expired")}</Badge>
                      ) : (
                        <Badge
                          variant="outline"
                          className="text-[10px] bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-400 dark:border-emerald-800/40"
                        >{tt("Active")}</Badge>
                      )}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className={cn(
                          "text-[10px]",
                          sub.source === "stripe_only"
                            ? "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/15 dark:text-amber-400 dark:border-amber-500/30"
                            : "bg-muted",
                        )}
                      >
                        {sub.source}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-muted-foreground hover:text-primary"
                          onClick={() => onHistory(sub)}
                          title={tt("View subscription history")}
                        >
                          <History className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8 px-2 text-xs gap-1 text-muted-foreground hover:text-primary"
                          onClick={() => onManage(sub)}
                          title={tt("Manage tier & expiry")}
                        >
                          <Settings2 className="w-4 h-4" />
                          <span className="hidden lg:inline">{tt("Manage")}</span>
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-muted-foreground hover:text-destructive"
                          onClick={() => onSuspend(sub)}
                          title={sub.isSuspended ? tt("Unsuspend") : tt("Suspend")}
                        >
                          {sub.isSuspended ? (
                            <RotateCcw className="w-4 h-4" />
                          ) : (
                            <Ban className="w-4 h-4" />
                          )}
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-muted-foreground hover:text-destructive"
                          onClick={() => onRefund(sub)}
                          title={tt("Refund & cancel")}
                        >
                          <Undo2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
