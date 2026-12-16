import { Loader2, Square, Volume2 } from "lucide-react";
import { tt } from "@/components/languages/hardcodedTranslate";
import { useWordPronunciation } from "../hooks/useWordPronunciation";

export function WordPronunciation({ text, language }: { text: string; language: string }) {
  const { state, play } = useWordPronunciation();
  const busy = state === "loading";
  const active = busy || state === "playing";
  const label = `${tt(active ? "Stop reading" : "Listen")}: ${text}`;
  const Icon = busy ? Loader2 : active ? Square : Volume2;
  return (
    <>
      <button type="button" className="strongs-listen" title={label} aria-label={label}
        aria-busy={busy} onClick={() => void play(text, language)}>
        <Icon aria-hidden="true" className={`size-4${busy ? " animate-spin" : ""}`} />
      </button>
      {state === "failed" && <span role="status" className="text-xs text-muted-foreground">{tt("Audio unavailable")}</span>}
    </>
  );
}
