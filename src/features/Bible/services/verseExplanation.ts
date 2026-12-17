import { sendPostRequest } from "@/services/api";
import { activeBible } from "@/services/activeBible";
import type { VerseExplanationData } from "../types";

export async function getVerseExplanation(
  bookName: string,
  chapter: number,
  verse: number,
  lang?: string,
  versionId = activeBible(),
): Promise<VerseExplanationData | null> {
  const nkjv = /^NKJV?$/i.test(versionId?.trim() || "");
  const response = await sendPostRequest<VerseExplanationData>("bible", "get-verse-explanation", {
    bookName,
    chapter,
    verseNumber: verse,
    bibleVersion: nkjv ? "NKJV" : versionId,
    ...(lang ? { lang } : {}),
  }, { includeLanguage: !lang });

  if (response.returnCode >= 400 && response.returnCode !== 404) {
    throw new Error(response.returnMessage || "Could not load verse explanation");
  }
  if (nkjv && response.returnData?.bibleVersion !== "NKJV") return null;
  return response.returnCode === 200 && response.returnData
    ? response.returnData
    : null;
}
