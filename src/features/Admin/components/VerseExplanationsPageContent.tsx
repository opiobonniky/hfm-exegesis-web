// AdminVerseExplanations — thin page composing hook + shared admin components
"use client";

import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Lightbulb, LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AdminCardGridSkeleton } from "./AdminCardGridSkeleton";
import {
  useVerseExplanationList,
  VERSE_EXPLANATION_PAGE_SIZE,
  type VerseExplanationListItem,
} from "../hooks/useVerseExplanationList";
import {
  AdminPageHeader,
  AdminPageContent,
  AdminEmptyState,
  AdminListToolbar,
  VerseExplanationFilters,
  VerseExplanationTable,
  VerseExplanationDeleteDialog,
} from "../components";
import { tt } from '@/components/languages/hardcodedTranslate';

export function VerseExplanationsPageContent() {
  const navigate = useNavigate();
  const { data, actions } = useVerseExplanationList();
  const h = { ...data, ...actions };
  const [deleteTarget, setDeleteTarget] =
    useState<VerseExplanationListItem | null>(null);
  // Restore nearby rows after returning from details. A record can move or
  // disappear, so restoring it must not fetch the full list.
  const restoration = useRef({ id: h.restoreId, found: false, requests: 0 });
  useEffect(() => {
    if (restoration.current.id !== h.restoreId) {
      restoration.current = { id: h.restoreId, found: false, requests: 0 };
    }
    if (restoration.current.found || h.restoreId == null || h.loading ||
        h.search || h.bookName || h.chapter || h.creatorName) return;
    const target = document.getElementById(`verse-explanation-${h.restoreId}`);
    if (target) {
      restoration.current.found = true;
      target.scrollIntoView({ block: 'center' });
      return;
    }
    const maxRequests = h.restoreIndex == null ? 2
      : Math.min(2, Math.floor(h.restoreIndex / VERSE_EXPLANATION_PAGE_SIZE));
    if (h.hasMore && !h.loadError && restoration.current.requests < maxRequests) {
      restoration.current.requests += 1;
      h.loadMore();
    }
  }, [h.restoreId, h.restoreIndex, h.data.items, h.hasMore, h.loading, h.loadError, h.loadMore,
    h.search, h.bookName, h.chapter, h.creatorName]);

  return (
    <div className="min-h-screen bg-background">
      <AdminPageHeader
        fullWidth
        title={tt(" Explanations")}
        subtitle={`${h.data.totalCount || 0} explanation${(h.data.totalCount || 0) !== 1 ? "s" : ""}`}
        icon={<Lightbulb className="w-5 h-5 text-primary" />}
        onBack={h.goBack}
        onAdd={() => navigate("/admin/add-verse-explanation")}
        addLabel={tt("Add explanation")}
      />

      <AdminPageContent fullWidth>
        {/* Search and filters stay pinned together while the list scrolls. */}
        <div className="sticky top-0 z-30 -mx-1 mb-4 space-y-2 bg-background/95 px-1 pb-2 backdrop-blur supports-[backdrop-filter]:bg-background/85">
          <AdminListToolbar
            sticky={false}
            value={h.search}
            onChange={h.setSearch}
            placeholder={tt("Search by book, text, or name")}
            onClear={h.clearFilters}
            clearDisabled={!h.search && !h.bookName && !h.chapter && !h.creatorName}
          />
          <VerseExplanationFilters
            showClear={false}
            bookName={h.bookName}
            chapter={h.chapter}
            creatorName={h.creatorName}
            onBookChange={h.setBookName}
            onChapterChange={h.setChapter}
            onCreatorNameChange={h.setCreatorName}
            onClear={h.clearFilters}
          />
        </div>

        {h.data.items.length > 0 ? (
          <VerseExplanationTable
            items={h.data.items}
            onView={h.viewItem}
            onEdit={h.editItem}
            onDelete={setDeleteTarget}
          />
        ) : h.loading ? (
          <AdminCardGridSkeleton count={6} label={tt("Loading verse explanations…")} />
        ) : !h.loadError ? (
          <AdminEmptyState
            icon={<Lightbulb className="w-12 h-12" />}
            title={tt("No explanations found")}
            description={
              h.search || h.bookName || h.chapter || h.creatorName
                ? tt("No results for the current search or filters")
                : undefined
            }
            onAction={() => navigate("/admin/add-verse-explanation")}
          />
        ) : null}
        {h.loadError && (
          <div role="alert" className="mt-4 flex flex-wrap items-center gap-3 rounded-xl border border-border bg-card p-4 text-sm">
            <p>{h.loadError === "list-changed"
              ? tt("The list changed while loading. Refresh to see the latest explanations.")
              : tt("Failed to load verse explanations")}</p>
            <Button type="button" variant="outline" size="sm" onClick={h.retry}>
              {h.loadError === "list-changed" ? tt("Refresh list") : tt("Retry")}
            </Button>
          </div>
        )}
        {h.hasMore && !h.loadError && (
          <div className="mt-4 flex justify-center">
            <Button type="button" variant="outline" disabled={h.loading} aria-busy={h.loading} onClick={h.loadMore}>
              <LoaderCircle aria-hidden="true" className={h.loading ? "animate-spin" : "invisible"} />
              {tt("Load more")}
            </Button>
          </div>
        )}
      </AdminPageContent>

      <VerseExplanationDeleteDialog
        open={!!deleteTarget}
        bookName={deleteTarget?.bookName}
        chapter={deleteTarget?.chapter}
        verseNumber={deleteTarget?.verseNumber}
        deleting={h.deleting !== null}
        deletingId={h.deleting}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        onConfirm={async () => {
          if (!deleteTarget) return;
          await h.deleteItem(deleteTarget);
          setDeleteTarget(null);
        }}
      />
    </div>
  );
}
