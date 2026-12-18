import { cn } from "@/lib/utils";
import { Combobox } from "@/components/ui/combobox";
import { tt } from "@/components/languages/hardcodedTranslate";
import type { Covenant } from "@/hooks/useSearch";

interface SearchFiltersProps {
  bookFilter: string;
  onBookFilterChange: (book: string) => void;
  books: string[];
  covenant: Covenant;
  onCovenantChange: (covenant: Covenant) => void;
}
export default function SearchFilters({ bookFilter, onBookFilterChange, books, covenant, onCovenantChange }: SearchFiltersProps) {
  return (
    <>
      <div className="flex gap-1 rounded-lg bg-muted p-0.5" role="group" aria-label={tt("Testament")}>
        {([['all', 'All'], ['ot', 'Old Testament'], ['nt', 'New Testament']] as const).map(([value, label]) => (
          <button key={value} type="button" aria-pressed={covenant === value} onClick={() => onCovenantChange(value)}
            className={cn("rounded-md px-2.5 py-1.5 text-xs font-semibold", covenant === value ? "bg-card text-foreground shadow-sm" : "text-muted-foreground")}>
            {tt(label)}
          </button>
        ))}
      </div>
      <Combobox ariaLabel={tt("Filter books")} value={bookFilter} onChange={onBookFilterChange} clearable={false}
        placeholder={tt("All Books")} width="min-w-32 flex-1" className="h-9 text-xs"
        options={[{ value: "", label: tt("All Books") }, ...books.map(book => ({ value: book, label: tt(book) }))]} />
    </>
  );
}
