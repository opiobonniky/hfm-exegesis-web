import { useActiveBible } from "@/services/activeBible";
import { useEffect, useState } from "react";
import { tt } from "@/components/languages/hardcodedTranslate";
import { Button } from "@/components/ui/button";
import { Combobox } from "@/components/ui/combobox";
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
          <Combobox value={chapter ? String(chapter) : "all"} disabled={!book} clearable={false}
            onChange={value => onChange({ book, chapter: Number(value) || undefined })}
            ariaLabel={tt("Chapter")} placeholder={tt("All chapters")} width="w-full"
            options={[{ value: "all", label: tt("All chapters") },
              ...Array.from({ length: chapters }, (_, index) => ({ value: String(index + 1), label: displayDigits(index + 1) }))]} />
        </div>
        <div>
          <p className="mb-1 text-sm">{tt("Verse")}</p>
          <Combobox value={verse ? String(verse) : "all"} disabled={!chapter || !verses} clearable={false}
            onChange={value => onChange({ book, chapter, verse: Number(value) || undefined })}
            ariaLabel={tt("Verse")} busy={Boolean(chapter && !verses && !failed)} placeholder={tt("All verses")} width="w-full"
            options={[{ value: "all", label: tt("All verses") },
              ...(verses ?? []).map(number => ({ value: String(number), label: displayDigits(number) }))]} />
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
