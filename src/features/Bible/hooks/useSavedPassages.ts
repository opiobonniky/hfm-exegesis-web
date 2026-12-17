import { useEffect, useState } from "react";
import { useActiveBible } from "@/services/activeBible";
import { bibleApi } from "@/services/bibleApi";

type Ref = { bookName?: string; chapter?: number | string; verseNumber?: number | string };

/** Fetch each distinct chapter once, including for XML-only and offline editions. */
export function useSavedPassages(items: Ref[]) {
  const edition = useActiveBible();
  const [result, setResult] = useState<{ edition: string; texts: Record<string, string> }>();
  useEffect(() => {
    let current = true;
    const chapters = new Map<string, Set<number>>();
    for (const { bookName, chapter } of items) {
      if (!bookName || !chapter) continue;
      if (!chapters.has(bookName)) chapters.set(bookName, new Set());
      chapters.get(bookName)!.add(Number(chapter));
    }
    const batches = [...chapters].flatMap(([book, numbers]) => {
      const list = [...numbers];
      return Array.from({ length: Math.ceil(list.length / 3) }, (_, i) =>
        ({ book, chapters: list.slice(i * 3, i * 3 + 3) }));
    });
    const texts: Record<string, string> = {};
    const worker = async () => {
      while (current && batches.length) {
        const batch = batches.shift()!;
        const rows = await bibleApi.getVersesBatch(edition, batch.book, batch.chapters).catch(() => []);
        if (!current) return;
        for (const row of rows) {
          for (const verse of row.verses) texts[`${batch.book} ${row.chapterNumber}:${verse.verseNumber}`] = verse.text;
        }
      }
    };
    void Promise.all([worker(), worker(), worker()]).then(() => {
      if (current) setResult({ edition, texts });
    });
    return () => { current = false; };
  }, [items, edition]);
  return result?.edition === edition ? result.texts : {};
}
