// bookProloguesApi — admin service for fetching and persisting book prologues
// for the single-page add/edit editor.
import { sendPostRequest } from "@/services/api";
import type { BookOverviewSection } from "@/services/bookProloguesApi";
import { BIBLE_BOOK_CHAPTERS } from "@/features/Bible/constants";
import type { KeyScriptureEntry, PrologueEditorForm } from "../types";

export interface PrologueApiPayload {
  bookName: string;
  title: string;
  author: string;
  authorDetail: string;
  audience: string;
  dateWritten: string;
  locationWritten: string;
  purpose: string;
  keyTheme: string;
  summary: string;
  background: string;
  lessons: string;
  chapters: number | null;
  structure: BookOverviewSection[];
  christConnection: string;
  applications: string[];
  keyScripture: {
    bookName: string;
    chapter: number | null;
    verse: number | null;
    translation: string;
    reference: string;
    text: string;
  }[];
  mainThemes: string[];
  keyPeople: string[];
  keyVerses: string[];
}

export interface PrologueReadModel {
  bookName: string;
  title?: string;
  author?: string;
  authorDetail?: string;
  audience?: string;
  dateWritten?: string;
  locationWritten?: string;
  purpose?: string;
  keyTheme?: string;
  summary?: string;
  background?: string;
  lessons?: string;
  chapters?: number;
  structure?: BookOverviewSection[] | null;
  christConnection?: string;
  applications?: string[];
  keyScripture?: {
    bookName?: string;
    chapter?: number | null;
    verse?: number | null;
    translation?: string;
    reference?: string;
    text?: string;
  }[];
  mainThemes?: string[];
  keyPeople?: string[];
  keyVerses?: string[];
}

/** Legacy rows stored details as a single string; keep the text instead of blanking it. */
const sectionDetails = (details: BookOverviewSection["details"] | string | undefined) =>
  Array.isArray(details) ? details.join("\n") : details ?? "";

/** Chapter events like `24 — ...` still tell us the range when the field is empty. */
const deriveRange = (details: string) => {
  const chapters = Array.from(details.matchAll(/(?:^|\n)\s*(\d{1,3})\s*[—–:-]/g)).map((match) => Number(match[1]));
  if (!chapters.length) return "";
  return chapters.length === 1
    ? String(chapters[0])
    : `${Math.min(...chapters)}–${Math.max(...chapters)}`;
};

const coerceKeyScripture = (ks?: PrologueReadModel["keyScripture"]): KeyScriptureEntry[] =>
  (ks || []).map((s) => ({
    bookName: s?.bookName || "",
    chapter: s?.chapter ?? null,
    verse: s?.verse ?? null,
    translation: s?.translation || "",
    reference: s?.reference || "",
    text: s?.text || "",
  }));

/** Build the editor form without discarding saved chapter events. */
export const prologueToForm = (d: PrologueReadModel | null): PrologueEditorForm | null => {
  if (!d) return null;
  return {
    bookName: d.bookName || "",
    title: d.title || d.bookName || "",
    author: d.author || "",
    authorDetail: d.authorDetail || "",
    audience: d.audience || "",
    dateWritten: d.dateWritten || "",
    locationWritten: d.locationWritten || "",
    purpose: d.purpose || "",
    keyTheme: d.keyTheme || "",
    summary: d.summary || "",
    background: d.background || "",
    lessons: d.lessons || "",
    chapters: String(BIBLE_BOOK_CHAPTERS[d.bookName as keyof typeof BIBLE_BOOK_CHAPTERS] ?? d.chapters ?? ""),
    structure: (Array.isArray(d.structure) ? d.structure : []).map(section => {
      const details = sectionDetails(section?.details);
      const stored = typeof section?.range === "string"
        ? section.range
        // Older payloads used a different key for the same value.
        : String((section as { chapterRange?: string } | undefined)?.chapterRange ?? "");
      const title = section?.title ?? "";
      // The closing "Overall Progression" section covers the whole book, so a
      // saved row that lost its range still opens with the full chapter span
      // instead of an empty field.
      const chapterCount = BIBLE_BOOK_CHAPTERS[d.bookName as keyof typeof BIBLE_BOOK_CHAPTERS] ?? d.chapters;
      const overallRange = chapterCount && /^Overall Progression/i.test(title)
        ? (chapterCount === 1 ? "1" : `1–${chapterCount}`)
        : "";
      return {
        range: stored.trim() ? stored : deriveRange(details) || overallRange,
        title,
        details,
      };
    }),
    christConnection: d.christConnection || "",
    applications: d.applications || [],
    keyScriptures: coerceKeyScripture(d.keyScripture),
    mainThemes: d.mainThemes || [],
    keyPeople: d.keyPeople || [],
    keyVerses: d.keyVerses || [],
  };
};

/** Load a single prologue for prefilling the editor (used in edit mode). */
export const fetchBookPrologue = async (
  bookName: string,
): Promise<PrologueEditorForm | null> => {
  const res = await sendPostRequest<PrologueReadModel>(
    "book-prologues",
    "get",
    { bookName, lang: 'en' },
  );
  if (res.returnCode !== 200 || !res.returnData) return null;
  return prologueToForm(res.returnData);
};

/** Build the upsert payload from the editor form, mapping array fields. */
export const buildProloguePayload = (
  form: PrologueEditorForm,
): PrologueApiPayload => {
  const keyScripture = form.keyScriptures
    .map((s) => ({
      bookName: s.bookName.trim(),
      chapter: s.chapter,
      verse: s.verse,
      translation: s.translation.trim(),
      reference: (s.reference || "").trim(),
      text: (s.text || "").trim(),
    }))
    .filter((s) => (s.bookName || s.reference) && s.text);
  return {
    bookName: form.bookName.trim(),
    title: form.title.trim(),
    author: form.author,
    authorDetail: form.authorDetail,
    audience: form.audience,
    dateWritten: form.dateWritten,
    locationWritten: form.locationWritten,
    purpose: form.purpose,
    keyTheme: form.keyTheme,
    summary: form.summary,
    background: form.background,
    lessons: form.lessons,
    chapters: form.chapters ? parseInt(form.chapters, 10) : null,
    structure: form.structure.flatMap(section => {
      const range = (section.range ?? "").trim();
      const details = sectionDetails(section.details).split("\n").map(line => line.trim()).filter(Boolean);
      // Never drop a section that still holds content: fall back to a heading
      // built from its chapter range so saved events are not lost.
      const title = (section.title ?? "").trim() || (range ? `${form.bookName} ${range}` : "");
      if (!title && !details.length) return [];
      return [{ range, title, ...(details.length ? { details } : {}) }];
    }),
    christConnection: form.christConnection,
    applications: form.applications.filter(Boolean),
    keyScripture,
    mainThemes: form.mainThemes.filter(Boolean),
    keyPeople: form.keyPeople.filter(Boolean),
    keyVerses: form.keyVerses.filter(Boolean),
  };
};

/** Persist the prologue (upsert — create or update). */
export const upsertBookPrologue = async (
  form: PrologueEditorForm,
): Promise<{ ok: boolean; message?: string }> => {
  const payload = buildProloguePayload(form);
  const res = await sendPostRequest<unknown>(
    "book-prologues",
    "admin/upsert",
    payload,
  );
  if (res.returnCode === 200) return { ok: true };
  return { ok: false, message: res.returnMessage || "Failed to save" };
};
