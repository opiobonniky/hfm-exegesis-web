import { Button } from "@/components/ui/button";
import { Combobox } from "@/components/ui/combobox";
import { tt } from "@/components/languages/hardcodedTranslate";
import type { useAdminUsers } from "../hooks/useAdminUsers";
import { USERS_PAGE_SIZES } from "../constants";

export function AdminUsersPagination({ data, actions }: ReturnType<typeof useAdminUsers>) {
  const { page, pageSize, totalPages, totalCount, loading, users, selectedIds } = data;
  const firstPage = Math.max(0, Math.min(page - 2, totalPages - 5));
  const pages = Array.from({ length: Math.min(5, totalPages) }, (_, i) => firstPage + i);

  return <footer className="flex shrink-0 flex-wrap items-center justify-between gap-3 text-sm text-muted-foreground">
    <div className="flex items-center gap-3" aria-live="polite">
      <span>{tt("Showing")} {users.length ? page * pageSize + 1 : 0}–{users.length ? page * pageSize + users.length : 0} {tt("of")} {totalCount} {tt("users")}</span>
      {selectedIds.size > 0 && <button type="button" className="text-primary underline"
        onClick={() => actions.toggleSelection([...selectedIds], false)}>{selectedIds.size} {tt("selected · Clear")}</button>}
    </div>
    <div className="flex flex-wrap items-center gap-3">
      <div className="flex items-center gap-2">
        <span>{tt("Rows per page")}</span>
        <Combobox
          ariaLabel={tt("Rows per page")}
          options={USERS_PAGE_SIZES.map(size => ({ value: String(size), label: String(size) }))}
          value={String(pageSize)}
          onChange={value => actions.changePageSize(Number(value))}
          placeholder={tt("Rows per page")}
          searchPlaceholder={tt("Search…")}
          clearable={false}
          disabled={loading}
          width="w-24"
        />
      </div>
      <nav aria-label={tt("User pages")} className="flex flex-wrap gap-2">
        <Button variant="outline" size="sm" disabled={loading || page === 0} onClick={() => actions.goToPage(page - 1)}>{tt("Previous")}</Button>
        {pages.map(index => <Button key={index} variant={index === page ? "default" : "outline"} size="sm"
          aria-current={index === page ? "page" : undefined} disabled={loading} onClick={() => actions.goToPage(index)}>{index + 1}</Button>)}
        <Button variant="outline" size="sm" disabled={loading || page + 1 >= totalPages} onClick={() => actions.goToPage(page + 1)}>{tt("Next")}</Button>
      </nav>
    </div>
  </footer>;
}
