const scriptPrefix = /^(?:Hebrew|Greek)\s*:\s*/i;
const hebrew = /(?:\p{Script=Hebrew}\p{M}*)+/gu;
const greek = /(?:\p{Script=Greek}\p{M}*)+/gu;

export function originalWordDisplay(heading: string, romanization = "") {
  const text = heading.replace(scriptPrefix, "").trim();
  const hebrewText = text.match(hebrew)?.join(" ");
  const greekText = text.match(greek)?.join(" ");
  const script = hebrewText || greekText;
  const transliteration = (romanization.replace(scriptPrefix, "").trim() || text)
    .replace(hebrew, "").replace(greek, "").replace(/\(\s*\)/g, "")
    .replace(/^[\s,;:/·—–-]+|[\s,;:/·—–-]+$/g, "").replace(/\s{2,}/g, " ");
  const word = script || transliteration || text;
  const speech = script
    ? { text: script, language: hebrewText ? "he" : "el" }
    : /\p{Script=Latin}/u.test(transliteration) ? { text: transliteration, language: "en" } : null;
  return { word, transliteration: script ? transliteration : "", speech };
}
