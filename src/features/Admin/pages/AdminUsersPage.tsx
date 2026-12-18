import { CreditCard, Plus, Users } from "lucide-react";
import { Link } from "react-router-dom";
import { tt } from "@/components/languages/hardcodedTranslate";
import { Button } from "@/components/ui/button";
import { AdminDeleteDialog } from "../components/AdminDeleteDialog";
import { AdminEmptyState } from "../components/AdminStates";
import { AdminUsersPagination } from "../components/AdminUsersPagination";
import { AdminUsersToolbar } from "../components/AdminUsersToolbar";
import { UsersTable } from "../components/UsersTable";
import { useAdminUsers } from "../hooks/useAdminUsers";

export default function AdminUsersPage() {
  const { data, actions } = useAdminUsers();
  return (
    <main className="mx-auto flex h-full min-h-0 w-full max-w-[1600px] flex-col gap-3 overflow-hidden px-4 py-3 sm:gap-4 sm:px-8">
      <header className="flex shrink-0 flex-wrap items-center justify-between gap-3">
        <h1 className="flex items-center gap-3 text-3xl font-bold sm:text-4xl">
          {tt("Users")}
          {data.counts && <span className="rounded-full bg-muted px-3 py-1 text-base">{data.counts.all}</span>}
        </h1>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="outline"><Link to="/admin/subscriptions"><CreditCard className="me-2 h-4 w-4" />{tt("Subscriptions")}</Link></Button>
          <Button onClick={actions.openCreateUser}><Plus className="me-2 h-4 w-4" />{tt("Add user")}</Button>
        </div>
      </header>
      <AdminUsersToolbar data={data} actions={actions} />
      <div className="flex min-h-0 flex-1 flex-col">
        {data.loading ? (
          <p role="status" className="rounded-xl border bg-muted/30 p-8 text-sm text-muted-foreground">{tt("Loading users…")}</p>
        ) : data.loadError ? (
          <div role="alert" className="flex items-center gap-3 rounded-xl border p-4 text-sm">
            {tt("Failed to load users")} <Button size="sm" variant="outline" onClick={actions.refresh}>{tt("Retry")}</Button>
          </div>
        ) : data.users.length ? (
          <UsersTable data={data} actions={actions} />
        ) : (
          <AdminEmptyState icon={<Users className="h-10 w-10" />} title={tt("No users found")} />
        )}
      </div>
      {!data.loadError && data.totalCount > 0 && <AdminUsersPagination data={data} actions={actions} />}
      <AdminDeleteDialog open={!!data.userToDelete} onOpenChange={open => !open && actions.setUserToDelete(null)}
        title={tt("Delete User Permanently")}
        deleting={!!data.userToDelete && data.actionLoading === data.userToDelete.id}
        onConfirm={() => { if (data.userToDelete) void actions.handleDeleteUser(data.userToDelete); }}
        description={tt("This will permanently delete the user and all their associated data. This cannot be undone.")} />
    </main>
  );
}
