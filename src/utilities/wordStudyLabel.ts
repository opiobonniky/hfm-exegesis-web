const text = (value: unknown) => typeof value === 'string' ? value.trim() : '';

export function wordStudyLabel(row: {
  displaySurfaceText?: unknown;
  surfaceTextGloss?: unknown;
  surfaceTextOriginal?: unknown;
  surfaceText?: unknown;
  word?: unknown;
}) {
  return text(row.displaySurfaceText) ||
    [text(row.surfaceTextGloss), text(row.surfaceTextOriginal)].filter(Boolean).join(' — ') ||
    text(row.surfaceText) || text(row.word);
}
