import type { NavigateFunction } from "react-router-dom";

export function openLastPassage(navigate: NavigateFunction) {
  try {
    const { book, chapter } = JSON.parse(localStorage.getItem("exegesis_last_bible") || "{}");
    if (book && chapter) {
      return navigate("/bible-reader", { state: { book, chapter } });
    }
  } catch {
    // Unavailable storage or a malformed saved position.
  }
  return navigate("/bible-books");
}
