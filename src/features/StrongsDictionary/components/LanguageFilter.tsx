import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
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
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger className="w-32 sm:w-40" aria-label={tt("Original language")}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {LANG_FILTERS.map((f) => (
          <SelectItem key={f.value} value={f.value}>{tt(f.label)}</SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
