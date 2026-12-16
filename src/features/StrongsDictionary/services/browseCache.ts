export function readBrowseCache<T>(key: string): T | undefined {
  try {
    const entry = JSON.parse(localStorage.getItem(`strongs-browse:v1:${key}`) || "null");
    if (entry && Date.now() - entry.savedAt < 86_400_000) return entry.data;
  } catch { /* Storage can be disabled. */ }
}

export function writeBrowseCache<T>(key: string, data: T) {
  try {
    const prefix = "strongs-browse:v1:";
    const storageKey = prefix + key;
    localStorage.removeItem(storageKey);
    const keys = Object.keys(localStorage).filter(item => item.startsWith(prefix));
    if (keys.length >= 80) localStorage.removeItem(keys[0]);
    localStorage.setItem(storageKey, JSON.stringify({ savedAt: Date.now(), data }));
  } catch { /* A storage failure should not hide fresh results. */ }
}
