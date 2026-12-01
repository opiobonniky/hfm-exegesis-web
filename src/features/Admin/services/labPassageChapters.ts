import { editionKey } from "@/hooks/useBibleEditions";
import { bibleApi } from "@/services/bibleApi";

const chapters = new Map<string, ReturnType<typeof bibleApi.getVerses>>();

export function loadLabPassageChapter(version: string, book: string, chapter: number) {
  const key = `${editionKey(version)}:${book}:${chapter}`;
  const cached = chapters.get(key);
  if (cached) return cached;

  const request = bibleApi.getVerses(version, book, chapter);
  chapters.set(key, request);
  if (chapters.size > 64) {
    const oldest = chapters.keys().next().value;
    if (oldest !== undefined) chapters.delete(oldest);
  }

  // Keep both in-flight and successful reads so other sessions in the same
  // chapter can use them. A failed or empty response must remain retryable.
  const forget = () => { if (chapters.get(key) === request) chapters.delete(key); };
  void request.then(data => { if (!data?.verses?.length) forget(); }, forget);
  return request;
}
