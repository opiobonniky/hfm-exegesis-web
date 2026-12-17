import { useActiveBible } from "@/services/activeBible";
import { useEffect, useState } from "react";
import { tt } from "@/components/languages/hardcodedTranslate";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { BIBLE_BOOK_CHAPTERS, type BibleBookName } from "@/features/Bible/constants";
import { bibleApi } from "@/services/bibleApi";
import { displayDigits } from "@/services/numberLocale/format";
import { DictionaryBookField } from "./DictionaryBookField";

export type BrowsePassage = { book: string; chapter?: number; verse?: number };

export function BrowsePassageFields({ passage, onChange }: {
  passage: BrowsePassage; onChange: (value: BrowsePassage) => void;
}) {
  const { book, chapter, verse } = passage;
  const edition = useActiveBible();
  const key = `${edition}:${book}:${chapter}`;
  const [chapterData, setChapterData] = useState<{ key: string; verses?: number[] }>();
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    if (!book || !chapter) return;
    let current = true;
    void bibleApi.getVerses(edition, book, chapter).then(data => {
      if (!current) return;
      setChapterData({ key, verses: data.verses.map(row => row.verseNumber) });
    }).catch(() => { if (current) setChapterData({ key }); });
    return () => { current = false; };
  }, [edition, book, chapter, key, retry]);

  const verses = chapterData?.key === key ? chapterData.verses : undefined;
  const failed = chapterData?.key === key && !verses;
  const chapters = BIBLE_BOOK_CHAPTERS[book as BibleBookName] || 0;
  return (
    <>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-[2fr_1fr_1fr]">
        <div className="col-span-2 min-w-0 sm:col-span-1">
          <DictionaryBookField value={book} onChange={value => onChange({ book: value })} allowAll />
        </div>
        <div>
          <p className="mb-1 text-sm">{tt("Chapter")}</p>
          <Select value={chapter ? String(chapter) : "all"} disabled={!book}
            onValueChange={value => onChange({ book, chapter: Number(value) || undefined })}>
            <SelectTrigger aria-label={tt("Chapter")}><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{tt("All chapters")}</SelectItem>
              {Array.from({ length: chapters }, (_, index) => (
                <SelectItem key={index + 1} value={String(index + 1)}>{displayDigits(index + 1)}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div>
          <p className="mb-1 text-sm">{tt("Verse")}</p>
          <Select value={verse ? String(verse) : "all"} disabled={!chapter || !verses}
            onValueChange={value => onChange({ book, chapter, verse: Number(value) || undefined })}>
            <SelectTrigger aria-label={tt("Verse")} aria-busy={Boolean(chapter && !verses && !failed)}><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{tt("All verses")}</SelectItem>
              {verses?.map(number => <SelectItem key={number} value={String(number)}>{displayDigits(number)}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
      </div>
      {chapter && failed && (
        <p role="alert" className="text-sm">
          {tt("Could not load verse numbers.")}{" "}
          <Button variant="link" onClick={() => { setChapterData(undefined); setRetry(count => count + 1); }}>{tt("Retry")}</Button>
        </p>
      )}
    </>
  );
}
