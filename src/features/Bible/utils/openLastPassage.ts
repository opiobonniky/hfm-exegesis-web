import type { NavigateFunction } from "react-router-dom";
import { isBibleBook, clampChapter } from "../constants";

type Passage = { book: string; chapter: number; verse: number };
const positionKey = (id: string) => `exegesis_last_bible:${id}`;

export function saveLastPassage(id: string | undefined, passage: Passage) {
  if (!id) return;
  try { localStorage.setItem(positionKey(id), JSON.stringify(passage)); }
  catch { /* Reading still works with storage disabled. */ }
}

export function lastPassage(id?: string): Passage | undefined {
  if (!id) return;
  try {
    const { book, chapter, verse } = JSON.parse(localStorage.getItem(positionKey(id)) || "{}");
    if (isBibleBook(book) && Number.isInteger(chapter) && clampChapter(book, chapter) === chapter &&
        Number.isInteger(verse) && verse >= 1 && verse <= 176) {
      return { book, chapter, verse };
    }
  } catch {
    // Unavailable storage or a malformed saved position.
  }
}

export function openLastPassage(navigate: NavigateFunction, id?: string) {
  const state = lastPassage(id);
  return state ? navigate("/bible-reader", { state }) : navigate("/bible-books");
}
