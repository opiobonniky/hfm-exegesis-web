import { useEffect, useState, type ReactNode } from "react";
import { tt } from "@/components/languages/hardcodedTranslate";
import { MAX_CHAPTERS } from "@/features/Lab/constants";
import { bibleApi, type Translation } from "@/services/bibleApi";

type Selection = { translation: string; book: string; chapter: number; start: number; end: number };

export function PassageFields({
  value,
  change,
  lab = false,
  preview,
  children,
}: {
  value: Selection;
  change: (patch: Partial<Selection>) => void;
  lab?: boolean;
  preview?: (text: string) => ReactNode;
  children: (valid: boolean) => ReactNode;
}) {
  const { translation, book, chapter, start, end } = value;
  const [versions, setVersions] = useState<Translation[]>([]);
  const [retry, setRetry] = useState(0);
  const key = `${translation}/${book}/${chapter}/${retry}`;
  const [result, setResult] = useState<{ key: string; rows: { verseNumber: number; text: string }[] }>();
  useEffect(() => {
    let live = true;
    bibleApi
      .getTranslations()
      .then((rows) => {
        if (live) setVersions(rows);
      })
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [retry]);
  useEffect(() => {
    let live = true;
    bibleApi
      .getVerses(translation, book, chapter)
      .then((data) => data.verses)
      .catch(() => [])
      .then((rows) => {
        if (live) setResult({ key, rows });
      });
    return () => {
      live = false;
    };
  }, [translation, book, chapter, key]);
  const rows = result?.key === key ? result.rows : [];
  const verses = rows.map((row) => Number(row.verseNumber));
  const options = (ns: number[]) => ns.map((n) => <option key={n}>{n}</option>);
  const valid = verses.includes(start) && (!lab || (verses.includes(end) && end >= start));
  return (
    <>
      {preview?.(rows.find((row) => Number(row.verseNumber) === start)?.text ?? "")}
      <section>
        <label>
          {tt("Translation")}
          <select
            value={translation}
            onChange={(e) => change({ translation: e.target.value, start: 1, end: 1 })}
          >
            {!versions.some((v) => v.id === translation) && <option>{translation}</option>}
            {versions.map((v) => (
              <option key={v.id} value={v.id}>
                {v.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          {tt("Book")}
          <select
            value={book}
            onChange={(e) => change({ book: e.target.value, chapter: 1, start: 1, end: 1 })}
          >
            {Object.keys(MAX_CHAPTERS).map((b) => (
              <option value={b} key={b}>
                {tt(b)}
              </option>
            ))}
          </select>
        </label>
        <label>
          {tt("Chapter")}
          <select
            value={chapter}
            onChange={(e) => change({ chapter: Number(e.target.value), start: 1, end: 1 })}
          >
            {options(Array.from({ length: MAX_CHAPTERS[book] }, (_, i) => i + 1))}
          </select>
        </label>
        <label>
          {tt("Starting verse")}
          <select
            value={start}
            onChange={(e) => change({ start: +e.target.value, end: Math.max(+e.target.value, end) })}
          >
            {options(verses)}
          </select>
        </label>
        {lab && (
          <label>
            {tt("Ending verse")}
            <select value={end} onChange={(e) => change({ end: +e.target.value })}>
              {options(verses.filter((n) => n >= start))}
            </select>
          </label>
        )}
      </section>
      {result?.key === key && !verses.length && (
        <>
          <p role="alert">{tt("Could not load this selection. Please try again.")}</p>
          <button onClick={() => setRetry((n) => n + 1)}>{tt("Try again")}</button>
        </>
      )}
      {children(valid)}
    </>
  );
}
