import { useMemo } from "react";
import { Loader2, Pause, Play, Square, Volume2 } from "lucide-react";
import { tt } from "@/components/languages/hardcodedTranslate";
import { useAudioPlayer } from "@/hooks/useAudioPlayer";
import { proseTracks } from "@/hooks/proseTracks";
import type { JournalDetailEntry, JournalDetailReflectionSection } from "../types";

interface Props {
  entry: JournalDetailEntry;
  reference: string;
  sections: JournalDetailReflectionSection[];
  language: string;
}

export default function JournalListen({ entry, reference, sections, language }: Props) {
  const tracks = useMemo(() => proseTracks([
    entry.title, reference, entry.content,
    ...sections.flatMap(section => [section.label, section.content]),
  ], language), [entry, reference, sections, language]);
  // Load voice preferences, but wait for Listen before synthesizing private text.
  const audio = useAudioPlayer({ language });
  if (!tracks.length) return null;
  const Icon = audio.isBuffering ? Loader2 : !audio.isPlaying ? Volume2 : audio.isPaused ? Play : Pause;
  const label = audio.isBuffering ? tt("Loading…") : !audio.isPlaying ? tt("Listen") :
    audio.isPaused ? tt("Resume") : tt("Pause");
  return <div className="my-5 flex flex-wrap items-center gap-3 text-[14px] font-semibold">
    <button type="button" disabled={audio.isBuffering} aria-busy={audio.isBuffering}
      className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-primary px-5 text-primary-foreground hover:bg-primary/90"
      onClick={() => audio.isPlaying ? audio.togglePause() : audio.startPlayback(tracks)}>
      <Icon size={18} aria-hidden className={audio.isBuffering ? "animate-spin" : undefined} />
      {label}
    </button>
    {audio.isPlaying && <button type="button" onClick={audio.stopPlayback}
      className="inline-flex min-h-[44px] items-center gap-2 rounded-full border px-4 hover:bg-muted">
      <Square size={15} aria-hidden />{tt("Stop reading")}
    </button>}
  </div>;
}
