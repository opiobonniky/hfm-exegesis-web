import { ArrowLeft, CheckCircle2, Copy, Download, Loader2, MoreHorizontal, Pencil, Share2, Star, Trash2 } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { tt } from '@/components/languages/hardcodedTranslate';

export interface JournalDetailTopBarProps {
  disabled?: boolean;
  isOwner: boolean;
  isFavorite: boolean;
  copied: boolean;
  exporting: boolean;
  updatingFavorite: boolean;
  onBack: () => void;
  onToggleFavorite: () => void;
  onShare: () => void;
  onExportPdf: () => void;
  onCopy: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

export default function JournalDetailTopBar(props: JournalDetailTopBarProps) {
  return (
    <div className="sticky top-0 z-20 border-b border-border/60 dark:border-stone-800/60 bg-background/95 backdrop-blur-md">
      <div className="max-w-[720px] mx-auto px-3 flex flex-wrap items-center justify-between min-h-[56px]">
        <button onClick={props.onBack} className="flex items-center gap-1.5 min-h-[44px] text-[14px] font-medium text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft className="size-[17px]" />{tt("Journal")}</button>
        <fieldset disabled={props.disabled} className={cn("flex items-center flex-wrap border-0 p-0 [&_button]:min-h-[42px] [&_button]:min-w-[40px] [&_button]:inline-flex [&_button]:items-center [&_button]:justify-center", props.disabled && "opacity-40")}>
          <button onClick={props.onToggleFavorite} disabled={props.updatingFavorite} aria-label={tt("Toggle favorite")} aria-pressed={props.isFavorite} className="p-1.5 rounded-lg hover:bg-stone-200/60 dark:hover:bg-stone-800/60 transition-colors disabled:opacity-50">
            {props.updatingFavorite ? <Loader2 className="size-[17px] animate-spin text-muted-foreground" /> : <Star className={cn("size-[17px]", props.isFavorite ? "text-amber-500 fill-amber-500" : "text-muted-foreground")} />}
          </button>
          <button onClick={props.onShare} aria-label={tt("Share entry")} className="p-1.5 rounded-lg hover:bg-stone-200/60 dark:hover:bg-stone-800/60 transition-colors"><Share2 className="size-[17px] text-muted-foreground" /></button>
          <button onClick={props.onExportPdf} disabled={props.exporting} aria-label={tt("Download PDF")} className="inline-flex items-center gap-1 p-2 text-xs font-semibold text-muted-foreground rounded-lg hover:bg-muted transition-colors">
            {props.exporting ? <Loader2 className="size-4 animate-spin" /> : <Download className="size-4" />} <span className="hidden sm:inline">PDF</span>
          </button>
          <button onClick={props.onCopy} aria-label={tt("Copy entry")} className="p-1.5 rounded-lg hover:bg-stone-200/60 dark:hover:bg-stone-800/60 transition-colors">
            {props.copied ? <CheckCircle2 className="size-[17px] text-emerald-500" /> : <Copy className="size-[17px] text-muted-foreground" />}
          </button>
          {props.isOwner && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild><button aria-label={tt("Entry actions")} className="p-1.5 rounded-lg hover:bg-stone-200/60 dark:hover:bg-stone-800/60 transition-colors"><MoreHorizontal className="size-[17px] text-muted-foreground" /></button></DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="rounded-xl border-border dark:border-stone-800">
                <DropdownMenuItem onClick={props.onEdit} className="text-xs"><Pencil className="size-[17px] mr-2" />{tt("Edit")}</DropdownMenuItem>
                <DropdownMenuItem onClick={props.onDelete} className="text-xs text-red-600 dark:text-red-400"><Trash2 className="size-[17px] mr-2" />{tt("Delete")}</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </fieldset>
      </div>
    </div>
  );
}
