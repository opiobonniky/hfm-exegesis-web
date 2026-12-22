import { useEffect, useRef } from "react";
import {
  ArrowLeft, BookOpen, BookmarkCheck, ChevronRight, Feather, Landmark,
  Mail, ScrollText, Search, SearchX, Sparkles, X,
} from "lucide-react";
import { tt } from "@/components/languages/hardcodedTranslate";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import type { BibleBookSelectionProps } from "../types";

// Canonical numbers stay stable when book names are translated or filtered.
const law = "bg-teal-50 text-teal-800 dark:bg-teal-400/10 dark:text-teal-300";
const history = "bg-sky-50 text-sky-800 dark:bg-sky-400/10 dark:text-sky-300";
const wisdom = "bg-amber-50 text-amber-900 dark:bg-amber-400/10 dark:text-amber-300";
const prophecy = "bg-violet-50 text-violet-800 dark:bg-violet-400/10 dark:text-violet-300";
const letters = "bg-rose-50 text-rose-800 dark:bg-rose-400/10 dark:text-rose-300";
const sections = [
  { first: 1, last: 5, label: "The Law", icon: ScrollText, color: law },
  { first: 6, last: 17, label: "Historical Books", icon: Landmark, color: history },
  { first: 18, last: 22, label: "Poetry and Wisdom", icon: Feather, color: wisdom },
  { first: 23, last: 27, label: "Major Prophets", icon: BookOpen, color: prophecy },
  { first: 28, last: 39, label: "Minor Prophets", icon: ScrollText, color: letters },
  { first: 40, last: 44, label: "Gospels and Acts", icon: BookOpen, color: law },
  { first: 45, last: 57, label: "Paul’s Letters", icon: Mail, color: history },
  { first: 58, last: 65, label: "General Letters", icon: Mail, color: wisdom },
  { first: 66, last: 66, label: "Prophecy", icon: Sparkles, color: prophecy },
];

export default function BibleBookSelection({
  books, tabs, activeTestament, selectedBook, searchQuery, isFiltering, isRtl,
  title, subtitle, searchPlaceholder, noResultsLabel, chaptersLabel, currentBookLabel,
  backLabel, onBack, onSearchChange, onClearSearch, onTestamentChange, onSelectBook,
}: BibleBookSelectionProps) {
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const current = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (list.current) list.current.scrollTop = 0;
    if (!searchQuery.trim()) current.current?.scrollIntoView({ block: "nearest" });
  }, [activeTestament, searchQuery, selectedBook]);

  const clear = () => {
    onClearSearch();
    input.current?.focus();
  };

  return (
    <section aria-label={`${title} · ${subtitle}`} className="flex h-full min-h-0 flex-col bg-background" dir={isRtl ? "rtl" : "ltr"}>
      <header className="shrink-0 border-b bg-card">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center gap-3 px-4 py-3 sm:px-6 lg:gap-5 lg:py-5 xl:px-10">
          <Button variant="outline" size="icon" onClick={onBack} aria-label={backLabel}
            className="h-[44px] w-[44px] shrink-0 rounded-xl bg-card">
            <ArrowLeft className={cn("h-5 w-5", isRtl && "rotate-180")} />
          </Button>
          <div className="relative min-w-0 flex-1 lg:order-last lg:ms-auto lg:max-w-md">
            <Search className="pointer-events-none absolute start-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-muted-foreground" />
            <Input
              ref={input}
              value={searchQuery}
              aria-label={searchPlaceholder}
              placeholder={searchPlaceholder}
              onChange={event => onSearchChange(event.target.value)}
              onKeyDown={event => {
                if (event.key === "Escape") clear();
                if (event.key === "Enter" && !event.nativeEvent.isComposing && books.length === 1) {
                  onSelectBook(books[0].bookName);
                }
              }}
              className="h-[44px] rounded-xl bg-background/70 px-[42px] text-[16px] md:text-[15px]"
            />
            {searchQuery && (
              <button type="button" onClick={clear} aria-label={tt("Clear search")}
                className="absolute end-0 top-0 grid h-[44px] w-[44px] place-items-center rounded-xl text-muted-foreground hover:text-foreground">
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
          <div className="grid w-full grid-cols-2 gap-1 rounded-xl bg-muted p-1 lg:w-auto">
            {tabs.map(tab => {
              const active = !isFiltering && activeTestament === tab.value;
              return (
                <button key={tab.value} type="button" aria-pressed={active}
                  onClick={() => {
                    onClearSearch();
                    onTestamentChange(tab.value);
                  }}
                  className={cn(
                    "flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg px-1 text-[13px] font-semibold transition-colors sm:gap-2 sm:px-4 sm:text-[15px]",
                    active ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:bg-card/70 hover:text-foreground",
                  )}>
                  {tab.label}
                  <span className={cn("rounded-md px-1.5 py-0.5 text-[12px] tabular-nums", active ? "bg-primary-foreground/15" : "bg-card")}>
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </header>

      <div ref={list} className="min-h-0 flex-1 overflow-y-auto overscroll-contain [scrollbar-gutter:stable_both-edges]">
        <div className="mx-auto max-w-[1200px] space-y-6 px-4 py-5 pb-16 sm:space-y-8 sm:px-6 sm:pt-7 xl:px-10">
          {isFiltering && <p role="status" className="text-sm font-medium text-muted-foreground">
            {tt("Search results")} · {books.length}
          </p>}
          {!books.length && (
            <div className="flex min-h-56 flex-col items-center justify-center gap-4 text-center">
              <SearchX className="h-9 w-9 text-muted-foreground" />
              <p className="max-w-full break-words font-medium">{noResultsLabel} “{searchQuery}”</p>
              <Button variant="outline" onClick={clear}>{tt("Clear search")}</Button>
            </div>
          )}
          {sections.map(({ first, last, label, icon: Icon, color }) => {
            const group = books.filter(book => book.bookNumber >= first && book.bookNumber <= last);
            if (!group.length) return null;
            return (
              <section key={first} aria-labelledby={`books-${first}`}>
                <div className="mb-3 flex items-center gap-2.5">
                  <Icon aria-hidden size={19} className="text-foreground/70" />
                  <h2 id={`books-${first}`} className="text-[17px] font-semibold sm:text-[20px]">{tt(label)}</h2>
                  <span className="ms-1 h-px flex-1 bg-border" />
                </div>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-[repeat(auto-fill,minmax(185px,1fr))] sm:gap-3 xl:grid-cols-5">
                  {group.map(book => {
                    const selected = book.bookName === selectedBook;
                    return (
                      <button
                        key={book.bookName}
                        ref={selected ? current : undefined}
                        type="button"
                        aria-current={selected ? "true" : undefined}
                        onClick={() => onSelectBook(book.bookName)}
                        className={cn(
                          "group flex min-h-[76px] scroll-my-4 items-center gap-2 rounded-xl border bg-card px-2.5 py-3 text-start shadow-sm transition-colors hover:border-primary/60 hover:bg-primary/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:gap-3 sm:px-3.5",
                          selected && "border-primary bg-primary/10 ring-1 ring-primary",
                        )}
                      >
                        <span aria-hidden className={cn(
                          "grid h-[30px] w-[25px] shrink-0 place-items-center rounded-lg text-[11px] font-bold tabular-nums sm:h-[38px] sm:w-[33px] sm:text-[13px]",
                          selected ? "bg-primary text-primary-foreground" : color,
                        )}>
                          {String(book.bookNumber).padStart(2, "0")}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-[15px] font-semibold leading-snug [overflow-wrap:anywhere] sm:text-[16px]">
                            {book.displayName || book.bookName}
                          </span>
                          <span className="mt-1 block text-[12px] text-muted-foreground sm:text-[13px]">
                            {book.maxChapter} {book.maxChapter === 1 ? tt("chapter") : chaptersLabel}
                          </span>
                        </span>
                        {selected ? (
                          <BookmarkCheck aria-label={currentBookLabel} className="h-4 w-4 shrink-0 text-foreground" />
                        ) : (
                          <ChevronRight aria-hidden className={cn("hidden h-4 w-4 shrink-0 text-muted-foreground/60 group-hover:text-foreground sm:block", isRtl && "rotate-180")} />
                        )}
                      </button>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      </div>
    </section>
  );
}
