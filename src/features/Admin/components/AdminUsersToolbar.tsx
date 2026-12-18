import { Columns3, Filter, RefreshCw, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Combobox } from "@/components/ui/combobox";
import {
  DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { tt } from "@/components/languages/hardcodedTranslate";
import { ADMIN_USER_COLUMNS, ADMIN_USER_TABS } from "../constants";
import type { useAdminUsers } from "../hooks/useAdminUsers";
import type { AdminUserFilter, AdminUserRoleFilter } from "../types";
import { AdminSearchBar } from "./AdminStates";

export function AdminUsersToolbar({ data, actions }: ReturnType<typeof useAdminUsers>) {
  const [showFilters, setShowFilters] = useState(false);
  return <>
    <nav className="flex shrink-0 flex-wrap items-center gap-x-2 border-b" aria-label={tt("User list views")}>
      {ADMIN_USER_TABS.map(({ id, label }) => (
        <button key={id} type="button" aria-pressed={data.tab === id} onClick={() => actions.changeTab(id)}
          className={cn("border-b-2 border-transparent px-3 py-3 text-sm font-medium text-muted-foreground sm:px-5",
            data.tab === id && "border-primary text-primary")}>
          {tt(label)}
          {data.counts && <span className="ms-2 rounded-full bg-muted px-2 py-0.5 text-xs text-foreground">{data.counts[id]}</span>}
        </button>
      ))}
      <Link to="/admin/deleted-users" className="inline-flex items-center gap-2 border-s px-4 text-sm hover:text-primary">
        <Trash2 className="h-4 w-4" aria-hidden="true" />{tt("Deleted accounts")}
      </Link>
    </nav>
    <div className="flex shrink-0 flex-wrap items-center gap-3">
      <div className="w-full sm:w-72 lg:w-[29rem]">
        <AdminSearchBar value={data.search} onChange={actions.setSearch} placeholder={tt("Search users...")} />
      </div>
      <Button type="button" variant="outline" className="gap-2" aria-expanded={showFilters}
        onClick={() => setShowFilters(previous => !previous)}><Filter className="h-4 w-4" />{tt("Filters")}</Button>
      <Combobox
        ariaLabel={tt("Filter by role")}
        options={[
          { value: "all", label: tt("Role: All roles") },
          { value: "1", label: tt("Role: Admin") },
          { value: "2", label: tt("Role: User") },
        ]}
        value={data.tab === "admins" ? "1" : data.role}
        onChange={value => actions.changeRole(value as AdminUserRoleFilter)}
        placeholder={tt("Select role")}
        searchPlaceholder={tt("Search roles…")}
        clearable={false}
        disabled={data.tab === "admins"}
        width="w-36 sm:w-48"
      />
      <div className="ms-auto flex items-center gap-2">
        <Button type="button" variant="outline" size="icon" onClick={actions.refresh} disabled={data.loading} aria-label={tt("Refresh list")}>
          <RefreshCw className={cn("h-4 w-4", data.loading && "animate-spin")} />
        </Button>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button type="button" variant="outline" className="gap-2"><Columns3 className="h-4 w-4" />{tt("Columns")}</Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {ADMIN_USER_COLUMNS.map(({ id, label }) => (
              <DropdownMenuCheckboxItem key={id} checked={data.columns.has(id)} onCheckedChange={() => actions.toggleColumn(id)}
                onSelect={event => event.preventDefault()}>{tt(label)}</DropdownMenuCheckboxItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
    {showFilters && <div className="flex shrink-0 flex-wrap gap-3">
      <Combobox value={data.tab === "active" ? "yes" : data.status} disabled={data.tab === "active"}
        onChange={value => actions.changeStatus(value as AdminUserFilter)} clearable={false}
        ariaLabel={tt("Filter by status")} placeholder={tt("All statuses")} width="w-36"
        options={[{ value: "all", label: tt("All statuses") }, { value: "yes", label: tt("Active") }, { value: "no", label: tt("Inactive") }]} />
      <Combobox value={data.verified} onChange={value => actions.changeVerified(value as AdminUserFilter)} clearable={false}
        ariaLabel={tt("Filter by email verification")} placeholder={tt("Any verification status")} width="w-52"
        options={[{ value: "all", label: tt("Any verification status") }, { value: "yes", label: tt("Verified") }, { value: "no", label: tt("Unverified") }]} />
    </div>}
  </>;
}
