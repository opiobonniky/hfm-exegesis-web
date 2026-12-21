import { Search, X, RefreshCw } from "lucide-react";
import { Combobox } from "@/components/ui/combobox";
import { CATEGORIES, getCategoryLabel } from "../constants";
import { Button } from "@/components/ui/button";
import { tt } from "@/components/languages/hardcodedTranslate";
import type { JournalPageModel } from "../hooks/useJournalPageFull";
import { JournalEmptyState } from "./JournalEmptyState";
import { JournalHeader } from "./JournalHeader";
import { JournalListDeleteDialog } from "./JournalListDeleteDialog";
import { JournalListEntriesGrid } from "./JournalListEntriesGrid";
import { JournalListLoadingState } from "./JournalListLoadingState";
import { JournalListPagination } from "./JournalListPagination";
import { JournalSelectionBar } from "./JournalSelectionBar";
import { JournalActionDialog } from "./JournalActionDialog";
import { JournalSegmentControl } from "./JournalSegmentControl";

export function JournalListPageLayout({ page: p }: { page: JournalPageModel }) {
  return (
    <div className="min-h-full bg-background" dir={p.isRtl ? "rtl" : "ltr"}>
      <JournalHeader onCreate={p.createEntry} isDiscover={p.viewMode === "discover"} />
      <JournalSegmentControl viewMode={p.viewMode} setViewMode={p.handleViewModeChange} showFilters={p.showFilters} setShowFilters={p.setShowFilters} hasActiveFilters={p.hasActiveFilters} />
      <main className="mx-auto max-w-7xl px-4 py-3 sm:px-6 sm:py-6 lg:px-8">
        <div className="mb-2 flex items-center gap-2 sm:gap-3"><label className="flex min-w-0 flex-1 items-center gap-2 rounded-xl border bg-card px-3 sm:px-4"><Search className="size-4 shrink-0 text-muted-foreground" /><input aria-label={tt("Search entries")} placeholder={tt("Search entries...")} value={p.search} onChange={e => p.handleSearchChange(e.target.value)} className="h-10 min-w-0 flex-1 bg-transparent text-sm outline-none sm:h-12" />{p.search && <button aria-label={tt("Clear search")} onClick={() => p.handleSearchChange("")}><X className="size-4" /></button>}</label><Button variant="outline" size="icon" className="size-10 shrink-0 sm:size-12" onClick={p.refresh} disabled={p.loading} aria-label={tt("Refresh journals")}><RefreshCw className="size-4" /></Button></div>
        {p.showFilters && <div className="mb-3 rounded-xl border border-border bg-card p-3">
          <label className="mb-1 block text-xs font-semibold text-muted-foreground">{tt("Category")}</label>
          <Combobox value={p.category} onChange={value => p.setCategory(value)} ariaLabel={tt("Category")} placeholder={tt("Category")} width="w-full" clearable={false}
            options={CATEGORIES.map(({ value }) => ({ value, label: getCategoryLabel(p.t, value) }))} />
          {p.hasActiveFilters && <button type="button" className="mt-2 text-xs font-semibold text-primary" onClick={p.clearAllFilters}>{tt("Clear all")}</button>}
        </div>}
        <p className="mb-5 hidden text-xs text-muted-foreground sm:block">{tt("Hold a card or press Space to select. Press Escape to cancel.")}</p>
        {p.selectionMode && p.viewMode === "my" && <JournalSelectionBar selectedCount={p.selectedIds.size} entryCount={p.entries.length} onToggleAll={p.toggleSelectAll} onClear={p.clearSelection} onCancel={p.exitSelectionMode} onExport={() => p.openEntryAction("pdf")} onShare={() => p.openEntryAction("share")} />}
        {p.loading && <JournalListLoadingState />}
        {!p.loading && !p.entries.length && <JournalEmptyState hasSearch={!!p.search} currentCategory={p.category} isDiscover={p.viewMode === "discover"} onCreateNew={p.createEntry} />}
        {p.entries.length > 0 && <JournalListEntriesGrid entries={p.entries} selectionMode={p.viewMode === "my" && p.selectionMode} selectedIds={p.selectedIds} onSelect={p.toggleEntrySelection} onBeginSelection={p.viewMode === "my" ? p.beginSelection : undefined} onView={p.viewEntry} onDelete={p.viewMode === "my" ? p.openDeleteDialog : undefined} onFavorite={p.viewMode === "my" ? p.toggleFavorite : undefined} onAction={p.viewMode === "my" ? p.openEntryAction : undefined} />}
        <JournalListPagination page={p.page} totalPages={p.totalPages} hasPrevious={p.hasPrevious && !p.loading} hasNext={p.hasNext && !p.loading} isRtl={p.isRtl} onPrevious={p.handlePreviousPage} onNext={p.handleNextPage} />
      </main>
      <JournalListDeleteDialog entry={p.deleteDialog} deleting={p.deleting} onOpenChange={p.handleDeleteDialogOpenChange} onClose={p.closeDeleteDialog} onConfirm={p.handleDelete} />
      <JournalActionDialog action={p.entryAction} onClose={p.closeEntryAction} />
    </div>
  );
}
