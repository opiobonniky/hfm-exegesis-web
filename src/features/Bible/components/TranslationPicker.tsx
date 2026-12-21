import { Combobox } from "@/components/ui/combobox";
import { useLanguage } from "@/components/languages/languageProvider";
import { filterBibleTranslationsByLanguage } from "../services/freeBibleTranslations";

interface TranslationPickerProps {
  translations: { id: string; name: string; language?: string; attribution?: string | null }[];
  selectedId: string;
  onSelect: (id: string) => void;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function TranslationPicker({ translations, selectedId, onSelect, open, onOpenChange }: TranslationPickerProps) {
  const { t, lang } = useLanguage();
  const available = filterBibleTranslationsByLanguage(translations, lang);
  const active = available.find(translation => translation.id === selectedId);
  const ordered = active ? [active, ...available.filter(translation => translation !== active)] : available;

  return <Combobox value={selectedId} onChange={onSelect} open={open} onOpenChange={onOpenChange} clearable={false}
    selectedLabel={selectedId} ariaLabel={t.bibleReader.selectVersion} placeholder={t.bibleReader.selectVersion}
    searchPlaceholder={t.bibleReader.searchTranslations} emptyMessage={t.bibleReader.noTranslations}
    width="w-auto max-w-24 lg:max-w-32" className="h-10 gap-1 px-1.5 text-xs lg:h-9 lg:px-2.5" popoverWidth="w-[min(220px,calc(100vw-2rem))]" align="end" translate="no"
    options={ordered.map(translation => ({
      value: translation.id, label: translation.name, description: translation.attribution ?? undefined,
    }))} />;
}
