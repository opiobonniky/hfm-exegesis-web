// PrologueGrid — responsive grid of prologue cards with infinite scroll
import { RefObject } from "react";
import { Loader2 } from "lucide-react";
import { PrologueCard } from "./PrologueCard";
import { Button } from "@/components/ui/button";
import { tt } from '@/components/languages/hardcodedTranslate';

interface PrologueItem {
  bookName: string;
  title?: string;
  content?: string;
  isPublished?: boolean;
  createdOn?: string;
}

interface PrologueGridProps {
  items: PrologueItem[];
  loadingMore: boolean;
  hasMore: boolean;
  sentinelRef: RefObject<HTMLDivElement>;
  onLoadMore?: () => void;
  onEdit: (item: PrologueItem) => void;
  onDelete: (item: PrologueItem) => void;
  onView: (item: PrologueItem) => void;
}

export function PrologueGrid({
  items,
  loadingMore,
  hasMore,
  sentinelRef,
  onLoadMore,
  onEdit,
  onDelete,
  onView,
}: PrologueGridProps) {
  return (
    <>
      <div className="grid auto-rows-fr grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {items.map((item) => (
          <PrologueCard
            key={item.bookName}
            item={item}
            onEdit={() => onEdit(item)}
            onDelete={() => onDelete(item)}
            onView={() => onView(item)}
          />
        ))}
      </div>

      {/* Infinite scroll sentinel */}
      <div ref={sentinelRef} className="h-2 w-full" aria-hidden="true" />
      {loadingMore && (
        <div className="flex items-center justify-center py-4">
          <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
        </div>
      )}
      {!loadingMore && hasMore && onLoadMore && (
        <div className="flex justify-center py-4">
          <Button variant="outline" size="sm" onClick={onLoadMore}>
            {tt("Load more")}
          </Button>
        </div>
      )}
      {!hasMore && items.length > 0 && (
        <p className="text-center text-xs text-muted-foreground/50 py-4">{tt("All items loaded")}</p>
      )}
    </>
  );
}
