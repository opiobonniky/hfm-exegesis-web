import { Combobox } from "@/components/ui/combobox";
import { Crown, LockKeyhole } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { routes } from '@/components/Routes/routes';
import { useBibleSubscription } from '@/hooks/useBibleSubscription';
import { isOnlineBible } from '@/services/onlineBible';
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
  const navigate = useNavigate();
  const { subscribed, pending } = useBibleSubscription();
  const PaidIcon = subscribed ? Crown : LockKeyhole;
  const choose = (id: string) => {
    if (!isOnlineBible(id) || subscribed) onSelect(id);
    else if (!pending) navigate(routes.sower.path);
  };

  return <Combobox value={selectedId} onChange={choose} open={open} onOpenChange={onOpenChange} clearable={false}
    selectedLabel={selectedId} ariaLabel={t.bibleReader.selectVersion} placeholder={t.bibleReader.selectVersion}
    searchPlaceholder={t.bibleReader.searchTranslations} emptyMessage={t.bibleReader.noTranslations}
    width="w-auto max-w-24 lg:max-w-32" className="h-10 gap-1 px-1.5 text-xs lg:h-9 lg:px-2.5" popoverWidth="w-[min(220px,calc(100vw-2rem))]" align="end" translate="no"
    options={available.map(translation => ({
      value: translation.id, label: translation.name,
      icon: isOnlineBible(translation.id) ? <PaidIcon aria-hidden className="me-2 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" /> : undefined,
      description: isOnlineBible(translation.id)
        ? `Paid · ${subscribed ? 'Online only' : pending ? 'Checking subscription' : 'View plans'}`
        : translation.attribution ?? undefined,
    }))} />;
}
