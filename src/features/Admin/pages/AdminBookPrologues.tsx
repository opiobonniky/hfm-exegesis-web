// AdminBookPrologues — thin page composing hook + components (no inline HTML)
"use client";

import { useNavigate } from "react-router-dom";
import { ScrollText } from "lucide-react";
import { BIBLE_BOOKS } from "@/data/staticData";
import { useAdminBookProloguesPage } from "../hooks/useAdminBookProloguesPage";
import {
  AdminPageHeader,
  AdminEmptyState,
  AdminLoadingGrid,
  AdminPageContent,
} from "../components";
import { AdminListToolbar } from "../components/AdminListToolbar";
import { PrologueGrid } from "../components/PrologueGrid";
import { PrologueDeleteDialog } from "../components/PrologueDeleteDialog";
import { tt } from '@/components/languages/hardcodedTranslate';

const EDITOR_PATH = "/admin/book-prologue";

export default function AdminBookPrologues() {
  const { data, actions } = useAdminBookProloguesPage();
  const navigate = useNavigate();
  const subtitle = data.search
    ? `${data.totalCount} ${tt("results")}`
    : `${data.totalCount} / ${BIBLE_BOOKS.length} ${tt("books have overviews")}`;

  return (
    <div className="min-h-screen bg-background">
      <AdminPageHeader
        title={tt("Book Prologues Manager")}
        subtitle={subtitle}
        icon={<ScrollText className="w-5 h-5 text-primary" />}
        onBack={() => navigate("/admin")}
        onAdd={() => navigate(EDITOR_PATH)}
        addLabel="Add Prologue"
      />

      <AdminPageContent className="py-6">
        <AdminListToolbar
          value={data.search}
          onChange={actions.setSearch}
          onSearch={() => actions.refresh()}
          placeholder={tt("Search by book name...")}
          count={`${data.totalCount} ${tt("books")}`}
        />

        {data.loading && data.items.length === 0 ? (
          <AdminLoadingGrid />
        ) : data.items.length === 0 ? (
          <AdminEmptyState
            icon={<ScrollText className="w-12 h-12" />}
            title={tt("No prologues found")}
            message={
              data.search
                ? "Try a different search term"
                : "Create your first book prologue"
            }
            onAction={!data.search ? () => navigate(EDITOR_PATH) : undefined}
          />
        ) : (
          <PrologueGrid
            items={data.items}
            loadingMore={data.loadingMore}
            hasMore={data.hasMore}
            sentinelRef={data.sentinelRef}
            onLoadMore={actions.loadMore}
            onEdit={(item) =>
              navigate(EDITOR_PATH, { state: { bookName: item.bookName } })
            }
            onDelete={(item) => actions.setDeleteItem(item)}
            onView={(item) =>
              navigate(
                "/admin/book-prologues/detail", { state: { bookName: item.bookName } },
              )
            }
          />
        )}
      </AdminPageContent>

      <PrologueDeleteDialog
        open={!!data.deleteItem}
        bookName={data.deleteItem?.bookName || null}
        deleting={data.deleting === data.deleteItem?.bookName}
        onOpenChange={(o) => !o && actions.setDeleteItem(null)}
        onConfirm={actions.handleDelete}
      />
    </div>
  );
}
