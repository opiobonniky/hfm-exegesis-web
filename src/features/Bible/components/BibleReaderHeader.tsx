// Bible reader header - navigation, font size, audio toggle, translation picker, search
import { isOnlineBible } from "@/services/onlineBible";
import {
  ArrowLeft,
  Volume2,
  VolumeX,
  Search,
  ChevronDown,
  BookOpen,
  Layers3,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import FontSizeControls from "./FontSizeControls";
import TranslationPicker from "./TranslationPicker";
import type { BibleReaderHeaderProps } from "../types";
import { tt } from '@/components/languages/hardcodedTranslate';
import { useLanguage } from '@/components/languages/languageProvider';
import { displayDigits } from '@/services/numberLocale/format';

export default function BibleReaderHeader({
  bookName,
  chapter,
  backLabel,
  selectBookLabel,
  selectChapterLabel,
  searchLabel,
  listenLabel,
  stopLabel,
  isRtl,
  audioActive,
  translations,
  selectedTranslationId,
  translationOpen,
  fontSize,
  onBack,
  onSelectBook,
  onSelectChapter,
  onBookOverview,
  onAudioToggle,
  onTranslationSelect,
  onTranslationOpenChange,
  onFontSizeChange,
  onSearch,
}: BibleReaderHeaderProps) {
  const { lang } = useLanguage();
  return (
    <header className="z-30 shrink-0 border-b border-border/70 bg-background/90 backdrop-blur-xl">
      <div className="mx-auto grid w-full grid-cols-[2.75rem_minmax(0,1fr)_2.75rem] items-center gap-x-1 gap-y-1 border-b border-border/50 px-2 py-1.5 lg:flex lg:min-h-16 lg:gap-2 lg:border-0 lg:px-5 lg:py-0">
        {/* Back */}
        <Button
          variant="ghost"
          size="icon"
          className="col-start-1 row-start-1 size-11 lg:h-9 lg:w-9"
          onClick={onBack}
          aria-label={backLabel}
        >
          <ArrowLeft className={`h-4 w-4 ${isRtl ? "rotate-180" : ""}`} />
        </Button>

        {/* Book */}
        <button
          type="button"
          onClick={onSelectBook}
          aria-label={selectBookLabel}
          className="group col-start-2 row-start-1 flex min-w-0 items-center justify-center gap-1 rounded-xl px-1 py-1 text-center transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:justify-start lg:gap-2 lg:px-3 lg:py-1.5 lg:text-start"
        >
          <span className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary lg:flex">
            <BookOpen className="h-4 w-4" />
          </span>
          <span className="truncate font-[family-name:var(--font-heading)] text-base font-bold leading-tight tracking-tight text-foreground lg:max-w-[12rem]">
            {bookName}
          </span>
          <ChevronDown className="h-3.5 w-3.5 shrink-0 text-muted-foreground transition-transform group-hover:translate-y-0.5" />
        </button>

        {/* Chapter */}
        <button
          type="button"
          onClick={onSelectChapter}
          aria-label={selectChapterLabel}
          className="group col-start-1 row-start-2 flex min-h-10 w-max max-w-[calc(100vw-1rem)] items-center gap-1 rounded-xl px-1 py-1.5 text-start text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:gap-1.5 lg:px-3 lg:py-2"
        >
          <Layers3 className="hidden h-4 w-4 text-primary lg:block" />
          <span className="text-xs font-bold text-foreground lg:text-sm">
            {tt("Chapter")} {displayDigits(chapter, lang)}
          </span>
          <ChevronDown className="h-3.5 w-3.5 text-muted-foreground transition-transform group-hover:translate-y-0.5" />
        </button>

        <div className="hidden flex-1 lg:block" />

        {/* Book Overview (desktop) */}
        <Button
          variant="ghost"
          size="sm"
          onClick={onBookOverview}
          className="hidden h-9 gap-1.5 px-3 text-xs lg:flex"
        >
          <BookOpen className="w-3.5 h-3.5" />
          <span>{tt("Overview")}</span>
        </Button>

        {/* Font size (desktop) */}
        <FontSizeControls
          fontSize={fontSize}
          onFontSizeChange={onFontSizeChange}
          className="hidden lg:flex"
        />

        {/* Audio toggle */}
        <Button
          variant={audioActive ? "default" : "outline"}
          size="sm"
          onClick={onAudioToggle}
          disabled={!audioActive && isOnlineBible(selectedTranslationId)}
          className="col-start-2 row-start-2 mx-auto min-h-10 gap-1 px-2 text-xs lg:mx-0 lg:h-9 lg:gap-1.5 lg:px-2.5"
        >
          {audioActive ? (
            <VolumeX className="w-3.5 h-3.5" />
          ) : (
            <Volume2 className="w-3.5 h-3.5" />
          )}
          <span className="max-[345px]:hidden">
            {audioActive ? stopLabel : listenLabel}
          </span>
        </Button>

        {/* Translation */}
        <div className="col-start-3 row-start-2 min-w-0 justify-self-end lg:justify-self-auto">
          <TranslationPicker
            translations={translations}
            selectedId={selectedTranslationId}
            onSelect={onTranslationSelect}
            open={translationOpen}
            onOpenChange={onTranslationOpenChange}
          />
        </div>

        {/* Search */}
        <button
          type="button"
          onClick={onSearch}
          aria-label={searchLabel}
          className="col-start-3 row-start-1 flex size-11 items-center justify-center rounded-lg text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:h-9 lg:w-9 lg:border lg:border-border/60 lg:bg-muted/40"
        >
          <Search className="size-5 text-foreground lg:size-3.5" />
        </button>
      </div>
    </header>
  );
}
