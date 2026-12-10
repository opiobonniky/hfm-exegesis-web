/**
 * AuthLanguagePicker — language selector pill used in Login page.
 */
import { Globe, Check } from "lucide-react";
import { LANGUAGE_NAMES, type Language } from "@/components/languages/type";
import { getLanguageName } from "@/components/languages/localeUtils";
import { tt } from "@/components/languages/hardcodedTranslate";
import { cn } from "@/lib/utils";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectGroup,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface Props {
  currentLang: string;
  compact?: boolean;
  langLoading: boolean;
  onLanguageChange: (lang: Language) => void;
  labels: {
    primary?: string;
    european?: string;
    indian?: string;
    other?: string;
  };
}

const LANGUAGE_GROUPS = [
  { key: "primary", languages: ["en"] as Language[] },
  { key: "european", languages: ["de", "fr", "es", "pt", "it", "el", "ru"] as Language[] },
  { key: "indian", languages: ["hi", "bn", "ta", "te", "mr", "gu", "kn", "ml", "pa", "ur", "as", "doi", "kok", "mai", "mni", "or", "sa", "sat", "sd"] as Language[] },
  { key: "other", languages: ["ar", "sw", "ne", "fil", "ko"] as Language[] },
];

export function AuthLanguagePicker({
  currentLang,
  langLoading,
  onLanguageChange,
  labels,
  compact,
}: Props) {
  return (
    <div className="flex justify-center">
      <div className={cn("inline-flex items-center gap-2 rounded-full border border-border/50 bg-muted", !compact && "px-3 py-1.5")}>
        {!compact && <Globe aria-hidden="true" className="size-3.5 text-muted-foreground/70" />}
        <Select
          value={currentLang}
          onValueChange={(v) => onLanguageChange(v as Language)}
          disabled={langLoading}
        >
          <SelectTrigger aria-label={tt("Choose language")} className={cn(
            "notranslate border-0 bg-transparent p-0 shadow-none [&>svg:last-child]:hidden",
            compact ? "size-11 justify-center rounded-full text-foreground" : "h-7 gap-1 text-xs text-muted-foreground",
          )} translate="no">
            {compact ? <Globe aria-hidden="true" className="size-[18px]" /> : <SelectValue>
              <span>{LANGUAGE_NAMES[currentLang as Language]}</span>
            </SelectValue>}
          </SelectTrigger>
          <SelectContent className="notranslate min-w-[140px]" translate="no">
            {LANGUAGE_GROUPS.map((group) => (
              <SelectGroup key={group.key}>
                <SelectLabel className="text-[10px] font-bold tracking-widest uppercase text-muted-foreground/50">
                  {labels[group.key as keyof typeof labels] || group.key}
                </SelectLabel>
                {group.languages.map((code) => (
                  <SelectItem key={code} value={code} className="py-1.5 text-xs" onClick={() => onLanguageChange(code)}>
                    <div className="flex items-center justify-between w-full gap-2">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span>{LANGUAGE_NAMES[code]}</span>
                        {code !== "en" && (
                          <span className="text-muted-foreground/60 text-[10px]">
                            ({getLanguageName(code, "en")})
                          </span>
                        )}
                      </div>
                      {code === currentLang && (
                        <Check className="w-3 h-3 text-primary shrink-0" />
                      )}
                    </div>
                  </SelectItem>
                ))}
              </SelectGroup>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
