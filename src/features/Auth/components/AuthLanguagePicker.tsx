import { Globe } from "lucide-react";
import type { Language } from "@/components/languages/type";
import { cn } from "@/lib/utils";
import { LanguageSelector } from "./LanguageSelector";

interface Props {
  currentLang: string;
  compact?: boolean;
  langLoading: boolean;
  onLanguageChange: (lang: Language) => void;
  labels: { primary?: string; european?: string; indian?: string; other?: string };
}

export function AuthLanguagePicker({ currentLang, langLoading, onLanguageChange, labels, compact }: Props) {
  return (
    <div className="flex justify-center">
      <div className={cn("inline-flex items-center gap-2 rounded-full border border-border/50 bg-muted", !compact && "px-3 py-1.5")}>
        {!compact && <Globe aria-hidden="true" className="size-3.5 text-muted-foreground/70" />}
        <LanguageSelector value={currentLang} onChange={value => onLanguageChange(value as Language)} disabled={langLoading}
          groupLabels={labels} compact={compact}
          className={cn("border-0 bg-transparent p-0 shadow-none", compact ? "h-11" : "h-7 text-xs text-muted-foreground")} />
      </div>
    </div>
  );
}
