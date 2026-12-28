export function proseTracks(lines: (string | null | undefined)[], language: string) {
  const tracks: { text: string; language: string }[] = [];
  // Keep the opening short, then buffer longer passages while it plays.
  for (const line of lines) {
    if (!line?.trim()) continue;
    const text = line.trim().replace(/([^.!?…。！？؟])$/u, '$1.');
    for (const token of text.match(/\S{1,64}\s*/gu) ?? []) {
      const last = tracks.at(-1);
      if (!last || last.text.length + token.length > (tracks.length === 1 ? 80 : 320)) {
        tracks.push({ text: token, language });
      } else {
        last.text += token;
      }
    }
    tracks[tracks.length - 1].text += ' ';
  }
  return tracks;
}
