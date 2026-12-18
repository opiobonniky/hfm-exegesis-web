import { Combobox } from "@/components/ui/combobox";
import { tt } from "@/components/languages/hardcodedTranslate";
import { BIBLE_BOOKS } from "@/data/staticData";

export function LabBookSearchField({ value, onChange }: { value: string; onChange: (book: string) => void }) {
  return <Combobox value={value} onChange={onChange} options={BIBLE_BOOKS.map(book => ({ value: book, label: tt(book) }))}
    placeholder={tt("Choose a book...")} ariaLabel={tt("Book")} searchPlaceholder={tt("Type to filter Bible books...")}
    width="w-full" className="h-11 rounded-xl" clearable={false} />;
}
