// PrologueCard — compact prologue card with summary, author, theme and audit info.
import { Edit2, Trash2, Eye, User, BookOpen, Tag, CalendarDays } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { tt } from '@/components/languages/hardcodedTranslate';

interface PrologueItem {
  bookName: string;
  title?: string;
  summary?: string;
  author?: string;
  keyTheme?: string;
  purpose?: string;
  chapters?: number;
  christConnection?: string;
  createdOn?: string;
  updatedOn?: string | null;
  createdByName?: string | null;
  updatedByName?: string | null;
}

interface Props {
  item: PrologueItem;
  onEdit: () => void;
  onDelete: () => void;
  onView: () => void;
}

const formatDate = (value?: string | null) => {
  if (!value) return null;
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return null;
  return parsed.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
};

const truncate = (value: string, max: number) =>
  value.length > max ? `${value.slice(0, max).trimEnd()}\u2026` : value;

export function PrologueCard({ item, onEdit, onDelete, onView }: Props) {
  const title = item.title || item.bookName;
  const preview = item.summary || item.purpose || "";
  const theme = item.keyTheme?.trim() ? truncate(item.keyTheme.trim(), 90) : null;
  const created = formatDate(item.createdOn);
  const updated = formatDate(item.updatedOn);

  return (
    <Card className="group flex h-full flex-col border-border/70 bg-card/95 shadow-sm transition-all hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-lg">
      <CardHeader className="px-3 pb-1 pt-3">
        <CardTitle className="line-clamp-2 text-[15px] leading-5">{title}</CardTitle>
        <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] text-muted-foreground">
          <span className="flex min-w-0 items-center gap-1">
            <User className="h-3 w-3 shrink-0" />
            <span className="truncate">{item.author || tt("Author not set")}</span>
          </span>
          <span className="flex items-center gap-1">
            <BookOpen className="h-3 w-3" />
            {item.chapters ? `${item.chapters} ${tt("chapters")}` : tt("Chapters not set")}
          </span>
        </div>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col px-3 pb-2 pt-1">
        <div className="mb-1.5 flex items-start gap-1.5">
          <Tag className="mt-0.5 h-3 w-3 shrink-0 text-primary" />
          <p className="line-clamp-2 text-[11px] font-medium text-primary/80">
            {theme || tt("Theme not set")}
          </p>
        </div>

        {preview ? (
          <p className="mb-2 line-clamp-2 text-xs leading-5 text-muted-foreground">
            {preview}
          </p>
        ) : (
          <p className="mb-2 text-xs italic text-muted-foreground/50">{tt("No summary available")}</p>
        )}

        <div className="mt-auto space-y-0.5 pt-1 text-[11px] text-muted-foreground">
          {created && (
            <p className="flex items-center gap-1.5">
              <CalendarDays className="h-3 w-3 shrink-0" />
              {tt("Created By")} {item.createdByName || tt("System")}
              <span className="text-muted-foreground/50">·</span>
              {created}
            </p>
          )}
          {updated && (
            <p className="flex items-center gap-1.5">
              <CalendarDays className="h-3 w-3 shrink-0" />
              {tt("Updated")} {updated}
              {item.updatedByName && <span className="truncate">· {item.updatedByName}</span>}
            </p>
          )}
        </div>

        <div className="mt-2 flex items-center justify-end gap-1">
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7 rounded-md p-0 text-muted-foreground hover:text-foreground"
            onClick={onView}
            title={tt("View details")}
            aria-label={tt("View details")}
          >
            <Eye className="h-3.5 w-3.5" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7 rounded-md p-0 text-muted-foreground hover:text-foreground"
            onClick={onEdit}
            title={tt("Edit")}
            aria-label={tt("Edit")}
          >
            <Edit2 className="h-3.5 w-3.5" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7 rounded-md p-0 text-muted-foreground hover:text-destructive"
            onClick={onDelete}
            title={tt("Delete")}
            aria-label={tt("Delete")}
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
