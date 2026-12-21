import { useState, type ReactNode } from "react";
import { Search, BookOpen, Heart, SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { LoadingState, EmptyState } from "@/components/ui/states";
import type { StrongsWord } from "../hooks/useStrongsDictionaryPage";
import { WordCard } from "./WordCard";
import { tt } from '@/components/languages/hardcodedTranslate';
import { displayDigits } from "@/services/numberLocale/format";
import { LoadMoreWords } from "./LoadMoreWords";
import { BrowsePassageFields, type BrowsePassage } from "./BrowsePassageFields";

export function StrongsHeader() {
  return (
    <header className="prologue-hero">
      <p className="prologue-heading-meta">{tt("Scripture tools")} · {tt("Hebrew")} &amp; {tt("Greek")}</p>
      <h1>{tt("Strong's Dictionary")}</h1>
      <p className="prologue-deck">{tt("Explore Hebrew and Greek words, hear their pronunciation, and study how they are used in Scripture.")}</p>
    </header>
  );
}

interface StrongsBrowseTabProps {
  searchQuery: string;
  onSetSearchQuery: (query: string) => void;
  passage: BrowsePassage;
  browseWords: StrongsWord[];
  browseLoading: boolean;
  browseFailed: boolean;
  onRetry: () => void;
  browseCount: number;
  browseHasNext: boolean;
  languageFilter: ReactNode;
  selectedWord: StrongsWord | null;
  isFavorited: (num: string) => boolean;
  onSetPassage: (passage: BrowsePassage) => void;
  onSetSelectedWord: (w: StrongsWord) => void;
  onToggleFavorite: (w: StrongsWord) => void;
  onLoadMore: () => void;
}

export function StrongsBrowseTab({
  searchQuery,
  onSetSearchQuery,
  passage,
  browseWords,
  browseLoading,
  browseFailed,
  onRetry,
  browseCount,
  browseHasNext,
  languageFilter,
  selectedWord,
  isFavorited,
  onSetPassage,
  onSetSelectedWord,
  onToggleFavorite,
  onLoadMore,
}: StrongsBrowseTabProps) {
  const [filtersOpen, setFiltersOpen] = useState(false);
  const searching = Boolean(searchQuery.trim());
  const scopeLabel = passage.book
    ? `${tt(passage.book)}${passage.chapter ? ` ${displayDigits(passage.chapter)}` : ""}${passage.verse ? `:${displayDigits(passage.verse)}` : ""}`
    : tt("All books");
  return (
    <div className="space-y-4">
      <div className="hidden md:block"><BrowsePassageFields passage={passage} onChange={onSetPassage} /></div>
      <div className="flex items-end gap-2 md:gap-3">
        <div role="search" className="relative min-w-0 flex-1">
          <Search aria-hidden="true" className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input type="search" autoComplete="off" maxLength={120} aria-label={tt("Search Strong’s Dictionary")}
            placeholder={tt(passage.book ? "Search words in this passage" : "Search by word, Strong's number, or meaning...")}
            value={searchQuery} onChange={event => onSetSearchQuery(event.target.value)} className="ps-9" />
        </div>
        <button type="button" className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-border bg-background text-foreground md:hidden"
          aria-label={tt("Browse filters")} aria-expanded={filtersOpen}
          onClick={() => setFiltersOpen(open => !open)}>
          <SlidersHorizontal aria-hidden="true" className="size-4" />
        </button>
        <div className="hidden shrink-0 md:block">
          <p className="mb-1 text-sm">{tt("Original language")}</p>
          {languageFilter}
        </div>
      </div>
      {filtersOpen && <div className="space-y-3 rounded-xl border border-border bg-background p-3 md:hidden">
        <BrowsePassageFields passage={passage} onChange={onSetPassage} />
        <div><p className="mb-1 text-sm">{tt("Original language")}</p>{languageFilter}</div>
      </div>}
      {browseLoading && browseWords.length === 0 && <LoadingState message={tt(searching ? "Searching…" : "Loading words...")} />}
      {browseWords.length > 0 && (
        <>
          <p className="prologue-section-label" aria-live="polite">
            {displayDigits(browseWords.length)} / {displayDigits(browseCount)} · {scopeLabel}
          </p>
          <div className="grid gap-3">
            {browseWords.map((w, index) => (
              <WordCard key={`${w.browseBook}:${w.studyChapter}:${w.studyVerse}:${w.contentLanguage}:${w.strongsNumber}`} word={w}
                autoLoad={!searching && !passage.chapter} warmAudio={!searching && index === 0} isSelected={selectedWord?.strongsNumber === w.strongsNumber}
                isFavorited={isFavorited(w.strongsNumber)} onSelect={onSetSelectedWord} onToggleFavorite={onToggleFavorite} />
            ))}
          </div>
        </>
      )}
      {browseFailed && (
        <div role="alert" className="flex items-center gap-3">
          <span>{tt(searching ? "Search failed" : "Could not load words.")}</span>
          <Button variant="outline" onClick={onRetry}>{tt("Retry")}</Button>
        </div>
      )}
      {!browseLoading && !browseFailed && browseWords.length === 0 && (
        <EmptyState title={tt(searching ? "No results" : "No words found")}
          message={searching ? `${tt("No words found for")} “${searchQuery.trim()}”` : tt("No Strong’s entries found for this selection.")}
          icon={searching ? Search : BookOpen} />
      )}
      {!browseFailed && browseWords.length > 0 && browseHasNext && (
        <LoadMoreWords loading={browseLoading} onLoad={onLoadMore} />
      )}
    </div>
  );
}

interface StrongsFavoritesTabProps {
  favorites: StrongsWord[];
  selectedWord: StrongsWord | null;
  isFavorited: (num: string) => boolean;
  onSetSelectedWord: (w: StrongsWord) => void;
  onToggleFavorite: (w: StrongsWord) => void;
}

export function StrongsFavoritesTab({
  favorites,
  selectedWord,
  isFavorited,
  onSetSelectedWord,
  onToggleFavorite,
}: StrongsFavoritesTabProps) {
  if (favorites.length === 0) return <EmptyState title={tt("No saved words yet")} message={tt("Save words from Browse to find them here.")} icon={Heart} />;
  return (
    <div className="grid gap-3">
      {favorites.map((w) => (
        <WordCard key={w.strongsNumber} word={w} isSelected={selectedWord?.strongsNumber === w.strongsNumber}
          isFavorited={isFavorited(w.strongsNumber)} onSelect={onSetSelectedWord} onToggleFavorite={onToggleFavorite} />
      ))}
    </div>
  );
}
