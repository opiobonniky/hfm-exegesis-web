import { Combobox } from "@/components/ui/combobox";
import { Globe } from "lucide-react";
import { cn } from "@/lib/utils";
import { LANGUAGE_NAMES, type Language } from "@/components/languages/type";
import { getLanguageName } from "@/components/languages/localeUtils";
import { tt } from '@/components/languages/hardcodedTranslate';

interface LanguageSelectorProps {
  value: string;
  onChange: (v: string) => void;
  disabled: boolean;
  className?: string;
  compact?: boolean;
  groupLabels?: Partial<Record<keyof typeof LANGUAGE_GROUPS, string>>;
}

const LANGUAGE_GROUPS = {
  primary: ["en"],
  european: ["de", "fr", "es", "pt", "it", "el", "ru"],
  indian: ["hi", "bn", "ta", "te", "mr", "gu", "kn", "ml", "pa", "ur", "as", "doi", "kok", "mai", "mni", "or", "sa", "sat", "sd"],
  other: ["ar", "sw", "ne", "fil", "ko"],
} satisfies Record<string, Language[]>;

export function LanguageSelector({ value, onChange, disabled, className, compact, groupLabels }: LanguageSelectorProps) {
  const labels = { primary: tt("Primary"), european: tt("European"), indian: tt("Indian"), other: tt("Other") };
  return <Combobox value={value} onChange={onChange} disabled={disabled} translate="no" clearable={false}
    className={cn("font-semibold", compact && "justify-center rounded-full", className)}
    width={compact ? "w-11" : "w-auto"}
    triggerContent={compact ? <Globe aria-hidden="true" className="size-[18px]" /> : undefined}
    ariaLabel={tt("Choose language")} placeholder={LANGUAGE_NAMES[value as Language] ?? tt("Choose language")}
    searchPlaceholder={tt("Search languages…")}
    options={(Object.keys(LANGUAGE_GROUPS) as (keyof typeof LANGUAGE_GROUPS)[]).flatMap(group =>
      LANGUAGE_GROUPS[group].map(code => ({
        value: code, label: LANGUAGE_NAMES[code], group: groupLabels?.[group] || labels[group],
        description: code !== "en" ? getLanguageName(code, "en") : undefined,
      })),
    )} />;
}
