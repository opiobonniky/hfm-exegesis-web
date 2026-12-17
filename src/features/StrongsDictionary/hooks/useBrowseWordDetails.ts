import { useActiveBible } from "@/services/activeBible";
import { useCallback, useEffect, useRef, useState } from "react";
import { browseWordDetails } from "../services/strongsDictionaryService";
import type { StrongsWord } from "./useStrongsDictionaryPage";
import { readBrowseCache, writeBrowseCache } from "../services/browseCache";

type DetailState = { key: string; word?: StrongsWord; loading?: boolean; failed?: boolean; offset?: number };

export function useBrowseWordDetails(preview: StrongsWord, enabled = true) {
  const { browseBook, strongsNumber, contentLanguage, studyChapter, studyVerse } = preview;
  const key = useActiveBible() + JSON.stringify(studyChapter
    ? [browseBook, strongsNumber, contentLanguage, studyChapter, studyVerse]
    : [browseBook, strongsNumber, contentLanguage]);
  const [state, setState] = useState<DetailState>();
  const active = useRef<AbortController | null>(null);
  const load = useCallback(async (offset = 0) => {
    if (!contentLanguage) return;
    active.current?.abort();
    const request = new AbortController();
    active.current = request;
    const cacheKey = `detail:${key}`;
    const cached = offset === 0 ? readBrowseCache<StrongsWord>(cacheKey) : undefined;
    setState(previous => ({ key, word: cached ?? (previous?.key === key ? previous.word : undefined), loading: true, offset }));
    try {
      const word = await browseWordDetails(strongsNumber, browseBook, contentLanguage, offset, request.signal, studyChapter, studyVerse);
      if (request.signal.aborted) return;
      if (offset === 0) writeBrowseCache(cacheKey, word);
      setState(previous => ({
        key,
        word: offset > 0 && previous?.key === key && previous.word
          ? { ...word, contextualStudies: [...(previous.word.contextualStudies || []), ...(word.contextualStudies || [])] }
          : word,
      }));
    } catch {
      if (!request.signal.aborted) setState(previous => ({ ...previous, key, loading: false, failed: true }));
    }
  }, [browseBook, contentLanguage, key, strongsNumber, studyChapter, studyVerse]);
  useEffect(() => {
    if (!enabled) return;
    void load();
    return () => active.current?.abort();
  }, [enabled, load]);
  return { ...(state?.key === key ? state : undefined), load };
}
