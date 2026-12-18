import { Mic } from "lucide-react";
import { Combobox } from "@/components/ui/combobox";
import { useLanguage } from "@/components/languages/languageProvider";
import { tt } from "@/components/languages/hardcodedTranslate";
import type { TTSVoice } from "@/services/ttsService";
import { localizeVoiceName } from "@/services/voiceLabels";

interface VoiceControlProps {
  voices: TTSVoice[];
  selectedVoice: TTSVoice | null;
  onVoiceChange: (voice: TTSVoice) => void;
}

export function VoiceControl({ voices, selectedVoice, onVoiceChange }: VoiceControlProps) {
  const { lang } = useLanguage();
  return (
    <section className="flex items-center gap-3 rounded-xl border border-border/60 bg-background/70 p-3">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
        <Mic className="h-4 w-4" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">{tt("Reading voice")}</p>
        <Combobox value={selectedVoice?.voiceId} onChange={id => {
          const voice = voices.find(item => item.voiceId === id);
          if (voice) onVoiceChange(voice);
        }}
          ariaLabel={tt("Select voice")} placeholder={tt("Default")} searchPlaceholder={tt("Search voices…")}
          emptyMessage={tt("No voices found")} width="w-full" className="h-8 text-xs"
          clearable={false} translate="no"
          options={voices.map(voice => ({
            value: voice.voiceId, label: localizeVoiceName(voice.name, lang), keywords: [voice.name],
          }))} />
      </div>
    </section>
  );
}
