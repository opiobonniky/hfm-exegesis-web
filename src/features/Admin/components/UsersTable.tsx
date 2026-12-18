import { Checkbox } from "@/components/ui/checkbox";
import { tt } from "@/components/languages/hardcodedTranslate";
import { ADMIN_USER_COLUMNS } from "../constants";
import type { useAdminUsers } from "../hooks/useAdminUsers";
import { UserRowCard } from "./UserRowCard";

export function UsersTable({ data, actions }: ReturnType<typeof useAdminUsers>) {
  const ids = data.users.map(user => user.id);
  const selection = ids.every(id => data.selectedIds.has(id)) ? true : ids.some(id => data.selectedIds.has(id)) ? "indeterminate" : false;

  return <div className="min-h-0 flex-1 overflow-auto overscroll-contain rounded-xl border" aria-busy={data.loading}
    role="region" aria-label={tt("Users table")} tabIndex={0}>
    <table className="w-full min-w-[42rem] text-start text-sm">
      <thead className="sticky top-0 z-10 bg-muted shadow-[inset_0_-1px_hsl(var(--border))]">
        <tr>
          <th scope="col" className="w-14 px-5 py-4">
            <Checkbox aria-label={tt("Select all users on this page")} checked={selection}
              onCheckedChange={value => actions.toggleSelection(ids, value === true)} />
          </th>
          <th scope="col" className="min-w-52 px-3 py-4 text-start font-semibold">{tt("User")}</th>
          {ADMIN_USER_COLUMNS.filter(({ id }) => data.columns.has(id)).map(({ id, label }) =>
            <th key={id} scope="col" className="whitespace-nowrap px-3 py-4 text-start font-semibold">{tt(label)}</th>)}
          <th scope="col" className="w-16"><span className="sr-only">{tt("Actions")}</span></th>
        </tr>
      </thead>
      <tbody className="divide-y">
        {data.users.map(user => <UserRowCard key={user.id} user={user} data={data} actions={actions} />)}
      </tbody>
    </table>
  </div>;
}
