// Floating action bar for multi-selected verses - highlight, note, favorite, copy, share, listen
import {
  Highlighter,
  StickyNote,
  Star,
  Copy,
  Share2,
  Volume2,
  X,
  MoreHorizontal,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/components/languages/languageProvider";
import ReaderDock from "./ReaderDock";
import { tt } from '@/components/languages/hardcodedTranslate';
import { displayDigits } from '@/services/numberLocale/format';

interface VerseMultiSelectBarProps {
  count: number;
  onHighlight: () => void;
  onNote: () => void;
  onFavorite: () => void;
  onCopy: () => void;
  onShare: () => void;
  onListen: () => void;
  onClear: () => void;
  onMore: () => void;
}
export default function VerseMultiSelectBar({
  count,
  onHighlight,
  onNote,
  onFavorite,
  onCopy,
  onShare,
  onListen,
  onClear,
  onMore,
}: VerseMultiSelectBarProps) {
  const { t, lang } = useLanguage();
  const handlers: Record<string, () => void> = {
    highlight: onHighlight,
    note: onNote,
    favorite: onFavorite,
    copy: onCopy,
    share: onShare,
    listen: onListen,
    more: onMore,
  };
  const actions = [
    {
      key: "highlight",
      icon: Highlighter,
      label: t.bibleReader.highlight,
      color: "text-primary",
    },
    {
      key: "note",
      icon: StickyNote,
      label: t.bibleReader.addNote,
      color: "text-amber-500",
    },
    {
      key: "favorite",
      icon: Star,
      label: t.bibleReader.bookmark,
      color: "text-rose-500",
    },
    { key: "copy", icon: Copy, label: t.common.copy, color: "text-blue-500" },
    {
      key: "share",
      icon: Share2,
      label: t.common.share,
      color: "text-emerald-500",
    },
    {
      key: "listen",
      icon: Volume2,
      label: t.bibleReader.listen,
      color: "text-purple-500",
    },
    {
      key: "more",
      icon: MoreHorizontal,
      label: t.bibleReader.more,
      color: "text-purple-500",
    },
  ] as const;
  if (count === 0) return null;
  return (
    <ReaderDock
      barClassName={cn(
        "flex max-w-full items-center justify-start gap-0.5 overflow-x-auto overscroll-x-contain px-2",
        "sm:mx-auto sm:w-fit sm:justify-center sm:px-3",
      )}
    >
        {/* Count badge */}
        <div className="me-1 flex shrink-0 items-center gap-1.5 px-2 py-1">
          <span className="text-xs font-bold text-primary">{displayDigits(count, lang)}</span>
          <span className="text-[10px] text-[#475569] dark:text-slate-200">
            {count === 1 ? tt("verse") : tt("verses")}
          </span>
        </div>
        {/* Action buttons */}
        {actions.map(({ key, icon: Icon, label, color }) => (
          <button
            type="button"
            key={key}
            onClick={handlers[key]}
            className={cn(
              "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              color,
            )}
            title={label}
            aria-label={label}
          >
            <Icon className="w-4 h-4" />
          </button>
        ))}
        {/* Divider */}
        <div className="mx-0.5 h-6 w-px shrink-0 bg-border/50" />
        {/* Clear */}
        <button
          type="button"
          onClick={onClear}
          className="w-9 h-9 rounded-xl flex items-center justify-center text-[#475569] dark:text-slate-200 hover:bg-destructive/10 hover:text-destructive transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          title={t.common.close}
          aria-label={t.common.close}
        >
          <X className="w-4 h-4" />
        </button>
    </ReaderDock>
  );
}
