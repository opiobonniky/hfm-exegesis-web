import { useCallback, useEffect, useMemo } from "react";
import { useLocation, useNavigate } from "react-router-dom";

const fields = ["book", "chapter", "verse", "verseEnd", "labContext", "translation", "action", "ref"] as const;

/** Keep passage data on the current history entry, including across refreshes.
 * URLSearchParams is only an in-memory adapter for the reader's existing parsers. */
export function useBibleLocation() {
  const { pathname, search, state, key } = useLocation();
  const navigate = useNavigate();
  const params = useMemo(() => {
    const legacy = new URLSearchParams(search);
    const result = new URLSearchParams();
    for (const field of fields) {
      const value = legacy.get(field) ?? state?.[field];
      if (typeof value === "string" || typeof value === "number") result.set(field, String(value));
    }
    return result;
  }, [search, state]);

  const entryKey = state?.readerEntry ?? key;
  // Resolve old bookmarks once, replacing rather than adding a history entry.
  useEffect(() => {
    if (search) navigate(pathname, {
      replace: true, state: { ...Object.fromEntries(params), readerEntry: entryKey },
    });
  }, [search, navigate, pathname, params, entryKey]);

  const update = useCallback((
    change: (current: URLSearchParams) => URLSearchParams,
    options?: { replace: boolean },
  ) => {
    const next = change(params);
    if (next.toString() === params.toString()) return;
    navigate(pathname, {
      replace: options?.replace,
      state: { ...Object.fromEntries(next), ...(options?.replace && { readerEntry: entryKey }) },
    });
  }, [params, pathname, navigate, entryKey]);

  return [params, update] as const;
}
