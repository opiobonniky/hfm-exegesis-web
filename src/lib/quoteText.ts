const quotePairs: Record<string, string> = { '"': '"', "“": "”", "„": "“", "«": "»", "「": "」", "『": "』" };

/** Localized Scripture sometimes already supplies the outer quotation marks. */
export function quoteText(value: string): string {
  let body = value.trim();
  for (let end = quotePairs[body[0]]; body.length > 1 && end && body.endsWith(end); end = quotePairs[body[0]]) {
    body = body.slice(1, -1).trim();
  }
  return `“${body}”`;
}
