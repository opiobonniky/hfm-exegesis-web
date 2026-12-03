import { TOKEN_KEY } from "@/services/api";
import { adminApi } from "./adminApi";
import type { VerseExplanationDetail } from "../types";

const PREFETCH_WINDOW_MS = 15_000;

function requestDetail(id: string, token?: string) {
  return adminApi.request<VerseExplanationDetail>("bible", "get-verse-explanation-for-edit", { id }, {
    includeLanguage: false,
    ...(token && { authorizationToken: token }),
  });
}

type PrefetchedDetail = {
  id: string;
  token: string;
  expiresAt: number;
  request: ReturnType<typeof requestDetail>;
};

let prefetched: PrefetchedDetail | null = null;

function getPrefetch(id: string, token: string | null) {
  return prefetched?.id === id && prefetched.token === token && prefetched.expiresAt > Date.now()
    ? prefetched
    : null;
}

export function prefetchVerseExplanationDetail(id: string) {
  const token = localStorage.getItem(TOKEN_KEY);
  if (!token || getPrefetch(id, token)) return;
  const entry = {
    id,
    token,
    expiresAt: Date.now() + PREFETCH_WINDOW_MS,
    request: requestDetail(id, token),
  };
  prefetched = entry;
  void entry.request.then(response => {
    if (prefetched === entry && ((response.returnCode ?? response.status) !== 200 || !response.returnData)) {
      prefetched = null;
    }
  }).catch(() => {
    if (prefetched === entry) prefetched = null;
  });
}

export function discardVerseExplanationPrefetch() {
  prefetched = null;
}

export function loadVerseExplanationDetail(id: string) {
  const entry = getPrefetch(id, localStorage.getItem(TOKEN_KEY));
  if (!entry) return requestDetail(id);
  // Use a hover/focus request once. Opening again after an edit reads fresh data.
  discardVerseExplanationPrefetch();
  return entry.request;
}
