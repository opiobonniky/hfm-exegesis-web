import { sendPostRequest } from "@/services/api";
import type { VerseExplanationData } from "../types";

export async function getVerseExplanation(
  bookName: string,
  chapter: number,
  verse: number,
  lang?: string,
): Promise<VerseExplanationData | null> {
  const response = await sendPostRequest<VerseExplanationData>("bible", "get-verse-explanation", {
    bookName,
    chapter,
    verseNumber: verse,
    ...(lang ? { lang } : {}),
  }, { includeLanguage: !lang });

  if (response.returnCode >= 400 && response.returnCode !== 404) {
    throw new Error(response.returnMessage || "Could not load verse explanation");
  }
  return response.returnCode === 200 && response.returnData
    ? response.returnData
    : null;
}
