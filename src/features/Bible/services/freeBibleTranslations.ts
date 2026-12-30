import { subscriptionEditions } from '@/services/onlineBible';

/**
 * Free Bible translation IDs grouped by language code.
 *
 * When the user selects a language in the app/web, only Bible translations
 * matching that language are shown in the picker.
 */

export const FREE_BIBLE_IDS_BY_LANGUAGE: Record<string, string[]> = {
  en: ["Berean", "NKJV", "KJV", "ASV", "YLT", "Darby", "Tyndale", "GW", "EASY"],
  es: ["Spanish"],
  fr: ["French"],
  ar: ["Arabic"],
  de: ["German"],
  pt: ["Portuguese"],
  hi: ["Hindi"],
  bn: ["Bengali"],
  ur: ["Urdu"],
  sw: ["Swahili"],
  it: ["Italian"],
  el: ["GreekModern1904"],
  ru: ["Russian"],
  fil: ["Tagalog"],
  ta: ["Tamil2017"],
  te: ["Telugu2019"],
  mr: ["MarathiIRVMAR"],
  gu: ["Gujarati2017"],
  kn: ["KannadaIRV"],
  ml: ["MalayalamBCS"],
  pa: ["PunjabiIRV"],
  ne: ["Nepali2012"],
  ja: ["Japanese"],
  ko: ["Korean"],
  zh: ["ChineseSimplified"],
  yo: ["Yoruba"],
  id: ["Indonesian"],
  pl: ["Polish"],
  ro: ["Romanian"],
  tl: ["Tagalog"],
  tr: ["Turkish"],
  uk: ["Ukrainian"],
  vi: ["Vietnamese"],
};

export const PREFERRED_BIBLE_BY_LANGUAGE: Record<string, string> =
  Object.fromEntries(
    Object.entries(FREE_BIBLE_IDS_BY_LANGUAGE).map(([language, ids]) => [
      language,
      ids[0],
    ]),
  );

export function getPreferredBibleId(langCode: string): string {
  return PREFERRED_BIBLE_BY_LANGUAGE[langCode] || PREFERRED_BIBLE_BY_LANGUAGE.en;
}

export function getBibleCatalogLanguage(langCode: string): string {
  const code = langCode.toLowerCase().split(/[-_]/)[0];
  const names: Record<string, string> = { english: 'en', french: 'fr', spanish: 'es', arabic: 'ar', german: 'de', portuguese: 'pt', hindi: 'hi', tagalog: 'tl' };
  return code === "fil" ? "tl" : names[code] || code;
}

const PREFERRED_ENGLISH_EDS = ['Berean', 'NKJV', 'ASV', ...subscriptionEditions];

function englishEditionRank(id: string): number {
  const normalized =
    id === 'BSB' ? 'Berean' : id === 'NKJ' ? 'NKJV' : id;
  const index = PREFERRED_ENGLISH_EDS.indexOf(normalized);
  return index === -1 ? PREFERRED_ENGLISH_EDS.length : index;
}

/** Restrict picker options to the UI language, using catalog metadata first. */
export function filterBibleTranslationsByLanguage<T extends { id: string; language?: string | null; languageName?: string | null }>(
  translations: T[],
  langCode: string,
): T[] {
  const language = getBibleCatalogLanguage(langCode.toLowerCase());
  const legacyIds = FREE_BIBLE_IDS_BY_LANGUAGE[language] || [];
  const filtered = translations.filter((translation) =>
    translation.language || translation.languageName
      ? getBibleCatalogLanguage(translation.language || translation.languageName || '') === language
      : legacyIds.includes(translation.id === 'BSB' ? 'Berean' : translation.id),
  );
  if (language !== 'en') return filtered;
  // Keep the English list stable on Berean, NKJV, then the remaining catalog
  // order even when a cached catalog predates the backend's ordering.
  return [...filtered].sort(
    (a, b) => englishEditionRank(a.id) - englishEditionRank(b.id),
  );
}

/**
 * Get free Bible IDs for a specific language code.
 * Falls back to English if the language has no mapped translations.
 */
export function getFreeBibleIdsForLanguage(langCode: string): string[] {
  return FREE_BIBLE_IDS_BY_LANGUAGE[langCode] || FREE_BIBLE_IDS_BY_LANGUAGE.en;
}
