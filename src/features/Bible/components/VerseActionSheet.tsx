import {
  BookOpen, Copy, Headphones, Highlighter, NotebookPen,
  Play, Search, Share2, Star, StickyNote,
} from "lucide-react";

import {
  Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle,
} from "@/components/ui/sheet";
import type {
  LabStage,
  VerseActionSheetProps,
} from "../types";
import { LAB_STAGE_CONFIG } from "../constants";
import { ActionButton } from "./ActionButton";
import { LabStageItem } from "./LabStageItem";
import { ActionSection } from "./ActionSection";
import {
  getReaderLabel,
} from "../utils/readerPresentation";

export default function VerseActionSheet({
  open,
  onOpenChange,
  target,
  isRtl,
  labels,
  onStartLab,
  onListen,
  onHighlight,
  onNote,
  onJournal,
  onFavorite,
  onSearch,
  onShare,
  onCopy,
}: VerseActionSheetProps) {
  const reference = target
    ? `${target.book} ${target.chapter}:${target.verse}${target.verseEnd && target.verseEnd !== target.verse ? `-${target.verseEnd}` : ''}`
    : "";

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side={isRtl ? "left" : "right"}
        dir={isRtl ? "rtl" : "ltr"}
        overlayClassName="bg-brand-dark/60 backdrop-blur-[1px]"
        className="flex !w-[78vw] max-w-[430px] flex-col gap-0 overflow-hidden rounded-ss-[28px] bg-background p-0 shadow-2xl sm:!w-[430px] [&>button]:right-4 [&>button]:top-5 [&>button]:rounded-full [&>button]:bg-white/10 [&>button]:p-2 [&>button]:text-white [&>button]:opacity-100 [&>button]:ring-offset-brand-primary-dark [&>button]:hover:bg-white/20 rtl:[&>button]:left-4 rtl:[&>button]:right-auto"
      >
        <SheetHeader className="shrink-0 space-y-0 bg-brand-primary-dark px-5 pb-3 pt-5 pe-14 text-start text-white dark:bg-brand-dark">
          <div className="mb-1 flex items-center gap-2.5">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-white/15">
              <BookOpen className="size-[18px]" aria-hidden="true" />
            </span>
            <SheetTitle className="truncate text-lg font-extrabold tracking-tight text-white">
              {reference || getReaderLabel(labels, "selectVerse", "Select Verse")}
            </SheetTitle>
          </div>
          <SheetDescription className="text-[15px] font-medium leading-[23px] text-white/90">
            {target?.text ? (
              <>
                <span className="line-clamp-4">{target.text}</span>
                <span className="mt-2 block text-[13px] font-bold text-white/55">&ndash; {reference}</span>
              </>
            ) : (
              getReaderLabel(
                labels,
                "verseActionsDescription",
                "Study, save, and share this verse.",
              )
            )}
          </SheetDescription>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto overscroll-contain bg-background px-[18px] pb-6 pt-2">
          <div className="space-y-1">
            <section className="rounded-2xl border border-blue-500/15 bg-blue-500/10 px-3.5 py-2.5 text-foreground" aria-labelledby="exegesis-lab-title">
              <h2 id="exegesis-lab-title" className="text-[22px] font-black leading-tight">
                {getReaderLabel(labels, "exegesisLab", "Exegesis Lab")}
              </h2>
              <p className="mt-1.5 text-[13px] font-medium leading-[19px] text-muted-foreground">
                {getReaderLabel(labels, "exegesisLabDescription", "Take this verse through a guided journey from observation to practice.")}
              </p>
              <button
                type="button"
                className="mt-2.5 flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-blue-500/15 px-4 text-[15px] font-bold transition-colors hover:bg-blue-500/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                onClick={() => {
                  onOpenChange(false);
                  onStartLab("look");
                }}
              >
                <Play className="size-4 fill-current" aria-hidden="true" />
                <span>{getReaderLabel(labels, "openVerseInLab", "Open Verse in Lab")}</span>
                <span aria-hidden="true">›</span>
              </button>
            </section>

            <ActionSection title={getReaderLabel(labels, "fiveStepStudyTools", "The 5-step study tools")}>
              {LAB_STAGE_CONFIG.map(
                ({ stage, titleKey, titleFallback, descKey, descFallback }, index) => (
                  <LabStageItem
                    key={stage}
                    index={index}
                    title={getReaderLabel(labels, titleKey, titleFallback)}
                    description={getReaderLabel(labels, descKey, descFallback)}
                    onClick={() => {
                      onOpenChange(false);
                      onStartLab(stage as LabStage);
                    }}
                  />
                ),
              )}
            </ActionSection>

            <ActionSection title={getReaderLabel(labels, "listenHighlightSave", "Listen, highlight & save")}>
              <ActionButton
                icon={Headphones}
                title={getReaderLabel(labels, "listen", "Listen to Audio")}
                description={getReaderLabel(labels, "listenToAudioDescription", "Hear this verse read aloud.")}
                tone="success"
                onClick={() => { onOpenChange(false); onListen(); }}
              />
              <ActionButton
                icon={Highlighter}
                title={getReaderLabel(labels, "highlight", "Highlight Verse")}
                description={getReaderLabel(labels, "highlightDescription", "Highlight and color code.")}
                tone="warning"
                onClick={() => { onOpenChange(false); onHighlight(); }}
              />
              <ActionButton
                icon={StickyNote}
                title={getReaderLabel(labels, "notesLabel", "Notes")}
                description={getReaderLabel(labels, "notesDescription", "Add and view your verse notes.")}
                tone="primary"
                onClick={() => { onOpenChange(false); onNote(); }}
              />
              <ActionButton
                icon={NotebookPen}
                title={getReaderLabel(labels, "journal", "Journal")}
                description={getReaderLabel(labels, "journalDescription", "Write your personal reflections.")}
                tone="accent"
                onClick={() => { onOpenChange(false); onJournal(); }}
              />
              <ActionButton
                icon={Star}
                title={getReaderLabel(labels, "favorite", "Add to Favorites")}
                description={getReaderLabel(labels, "favoriteDescription", "Save this verse.")}
                tone="accent"
                onClick={() => { onOpenChange(false); onFavorite(); }}
              />
            </ActionSection>

            <ActionSection title={getReaderLabel(labels, "shareExport", "Share & export")}>
              <ActionButton
                icon={Search}
                title={getReaderLabel(labels, "searchThisText", "Search This Text")}
                description={getReaderLabel(labels, "searchThisTextDescription", "Find related words and passages.")}
                tone="primary"
                onClick={() => { onOpenChange(false); onSearch(); }}
              />
              <ActionButton
                icon={Share2}
                title={getReaderLabel(labels, "shareVerse", "Share Verse")}
                description={getReaderLabel(labels, "shareDescription", "Share this verse with others.")}
                tone="info"
                onClick={() => { onOpenChange(false); onShare(); }}
              />
              <ActionButton
                icon={Copy}
                title={getReaderLabel(labels, "copyVerse", "Copy Verse")}
                description={getReaderLabel(labels, "copyDescription", "Copy the verse text and reference.")}
                tone="info"
                onClick={() => { onOpenChange(false); onCopy(); }}
              />
            </ActionSection>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
