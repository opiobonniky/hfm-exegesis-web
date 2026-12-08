import bundledLabels from "./voice-labels.json";

const labels: Record<string, Readonly<Record<string, string>>> = bundledLabels;

export function localizeVoiceMetadata(value: string, language: string): string {
  const copy = labels[language];
  if (!copy || language === "en") return value;
  return value.split(/(\s*[,·]\s*)/).map(part => copy[part] ?? part).join("");
}

// Provider names and IDs are used for selection. Only translate the display
// descriptors inside the trailing parentheses, leaving the narrator intact.
export function localizeVoiceName(name: string, language: string): string {
  return name.replace(/\(([^()]*)\)$/, (_, details: string) =>
    `(${localizeVoiceMetadata(details, language)})`);
}
