import { useSyncExternalStore } from "react";

const key = "active_bible_edition";
const event = "exegesis-active-bible";
const canonical = (id: string) => /^(BSB|Berean)$/i.test(id) ? "Berean" : /^NKJV?$/i.test(id) ? "NKJV" : id;

// A reader selection follows the user across features; it is separate from
// the default in Settings and from a saved editor's source edition.
export function activeBible() {
  try {
    return canonical(localStorage.getItem(key) || localStorage.getItem("preferred_translation") || "Berean");
  } catch { return "Berean"; }
}

export function hasActiveBible() {
  try { return Boolean(localStorage.getItem(key)); } catch { return false; }
}

export function selectBible(id: string) {
  if (!id) return;
  try { localStorage.setItem(key, canonical(id)); } catch { return; }
  window.dispatchEvent(new Event(event));
}

function subscribe(notify: () => void) {
  window.addEventListener(event, notify);
  window.addEventListener("storage", notify);
  return () => {
    window.removeEventListener(event, notify);
    window.removeEventListener("storage", notify);
  };
}

export const useActiveBible = () => useSyncExternalStore(subscribe, activeBible, () => "Berean");
