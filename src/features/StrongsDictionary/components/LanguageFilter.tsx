import { Combobox } from "@/components/ui/combobox";
import { tt } from '@/components/languages/hardcodedTranslate';

const LANG_FILTERS = [
  { label: "All", value: "all" },
  { label: "Hebrew", value: "hebrew" },
  { label: "Greek", value: "greek" },
];

interface LanguageFilterProps {
  value: string;
  onChange: (value: string) => void;
}

export function LanguageFilter({ value, onChange }: LanguageFilterProps) {
  return (
    <Combobox value={value} onChange={onChange} ariaLabel={tt("Original language")} placeholder={tt("Original language")}
      width="w-32 sm:w-40" clearable={false} options={LANG_FILTERS.map(option => ({ ...option, label: tt(option.label) }))} />
  );
}
