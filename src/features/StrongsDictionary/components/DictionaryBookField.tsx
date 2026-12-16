import { Combobox } from "@/components/ui/combobox";
import { BIBLE_SELECTION_BOOKS } from "@/features/Bible/constants";
import { tt } from "@/components/languages/hardcodedTranslate";

export function DictionaryBookField({ value, onChange, allowAll }: {
  value: string; onChange: (value: string) => void; allowAll?: boolean;
}) {
  const books = BIBLE_SELECTION_BOOKS.map(book => ({
    value: book.bookName, label: tt(book.bookName),
    group: tt(book.testament === "Old" ? "Old Testament" : "New Testament"),
  }));
  return (
    <div className="min-w-0">
      <p className="mb-1 text-sm">{tt("Book")}</p>
      <Combobox ariaLabel={tt("Select a Book")} width="w-full" value={value || (allowAll ? "all" : "")}
        placeholder={tt("Choose a Bible book")} searchPlaceholder={tt("Search books…")}
        options={allowAll ? [{ value: "all", label: tt("All books"), group: "" }, ...books] : books}
        onChange={book => onChange(book === "all" ? "" : book)} />
    </div>
  );
}
