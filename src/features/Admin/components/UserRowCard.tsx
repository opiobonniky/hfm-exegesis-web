import { CheckCircle2, MoreHorizontal } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { tt } from "@/components/languages/hardcodedTranslate";
import { displayDate } from "@/services/numberLocale/format";
import { cn } from "@/lib/utils";
import type { AdminUser } from "../types";
import type { useAdminUsers } from "../hooks/useAdminUsers";
import { RoleSelector } from "./RoleSelector";

export function UserRowCard({ user, data, actions }: ReturnType<typeof useAdminUsers> & { user: AdminUser }) {
  const name = [user.firstName, user.lastName].filter(Boolean).join(" ") || user.username;
  const busy = data.actionLoading !== null;
  const paidTier = user.subscriptionTier && user.subscriptionTier !== "free" ? user.subscriptionTier.replace(/[_-]/g, " ") : null;
  const selected = data.selectedIds.has(user.id);
  const statusColor = user.status ? "bg-emerald-500" : "bg-muted-foreground";

  return <tr className={cn("bg-card hover:bg-muted/35", selected && "bg-muted/60")}>
    <td className="px-5 py-3">
      <Checkbox checked={selected} aria-label={`${tt("Select")} ${name}`}
        onCheckedChange={value => actions.toggleSelection([user.id], value === true)} />
    </td>
    <th scope="row" className="px-3 py-3 text-start font-normal">
      <button type="button" onClick={() => actions.viewUser(user)} className="flex max-w-96 items-center gap-3 text-start"
        aria-label={`${tt("View details")}: ${name}`}>
        <span className="relative shrink-0" aria-hidden="true">
          <Avatar firstName={user.firstName} lastName={user.lastName} username={user.username}
            src={user.profilePhotoUrl || undefined} size="md" />
          <span className={cn("absolute -bottom-0.5 -end-0.5 h-3 w-3 rounded-full border-2 border-card", statusColor)} />
        </span>
        <span className="min-w-0">
          <span className="block truncate font-semibold hover:underline">{name}</span>
          <span className="block truncate text-muted-foreground" title={user.email}>{user.email}</span>
        </span>
      </button>
    </th>
    {data.columns.has("role") && <td className="px-3 py-3">
      <RoleSelector userRole={Number(user.userRole) || 2} busy={busy} onRoleChange={role => actions.handleUpdateRole(user, role)} />
    </td>}
    {data.columns.has("status") && <td className="whitespace-nowrap px-3 py-3">
      <span className={cn("me-2 inline-block h-2 w-2 rounded-full", statusColor)} />{user.status ? tt("Active") : tt("Inactive")}
    </td>}
    {data.columns.has("verification") && <td className="whitespace-nowrap px-3 py-3">
      <CheckCircle2 className={cn("me-2 inline h-4 w-4", user.emailVerified ? "text-emerald-600 dark:text-emerald-400" : "text-muted-foreground")} />
      {user.emailVerified ? tt("Verified") : tt("Unverified")}
    </td>}
    {data.columns.has("subscription") && <td className="whitespace-nowrap px-3 py-3">
      {paidTier ? <span className="rounded-full bg-violet-100 px-2.5 py-1 text-xs capitalize text-violet-800 dark:bg-violet-900/50 dark:text-violet-200">{paidTier}</span> : "—"}
    </td>}
    {data.columns.has("activity") && <td className="whitespace-nowrap px-3 py-3">
      <span className="block">{user.lastLogin ? displayDate(user.lastLogin) : tt("Never")}</span>
      <span className="text-xs text-muted-foreground">{tt("Joined")} {displayDate(user.createdOn)}</span>
    </td>}
    <td className="px-3 py-3 text-end">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button type="button" variant="outline" size="icon" className="h-8 w-8" aria-label={`${tt("Actions for")} ${name}`}>
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onSelect={() => actions.viewUser(user)}>{tt("View details")}</DropdownMenuItem>
          <DropdownMenuItem disabled={busy} onSelect={() => actions.handleToggleStatus(user)}>{user.status ? tt("Deactivate") : tt("Activate")}</DropdownMenuItem>
          <DropdownMenuItem disabled={busy} onSelect={() => actions.handleToggleVerification(user)}>{user.emailVerified ? tt("Unverify") : tt("Verify")}</DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem disabled={busy} className="text-destructive" onSelect={() => actions.setUserToDelete(user)}>{tt("Delete user permanently")}</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </td>
  </tr>;
}
