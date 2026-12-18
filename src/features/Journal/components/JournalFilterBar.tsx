import { Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { DatePicker } from "@/components/ui/date-picker";
import { Combobox } from "@/components/ui/combobox";
import { cn } from "@/lib/utils";
import { CATEGORIES, getCategoryLabel, BOOK_NAMES } from "../constants";
import { tt } from '@/components/languages/hardcodedTranslate';

interface Props {
  t: any; isRtl: boolean;
  search: string; setSearch: (v: string) => void;
  category: string; setCategory: (v: string) => void;
  showFilters: boolean; viewMode: string;
  bookName: string; setBookName: (v: string) => void;
  source: string; setSource: (v: string) => void;
  strongsId: string; setStrongsId: (v: string) => void;
  startDate: string; setStartDate: (v: string) => void;
  endDate: string; setEndDate: (v: string) => void;
  hasActiveFilters: boolean; clearAllFilters: () => void;
}
export function JournalFilterBar({
  t, isRtl, search, setSearch, category, setCategory, showFilters, viewMode,
  bookName, setBookName, source, setSource, strongsId, setStrongsId,
  startDate, setStartDate, endDate, setEndDate, hasActiveFilters, clearAllFilters,
}: Props) {
  const inputCls = "h-9 text-sm rounded-xl bg-card dark:bg-stone-900 border-border dark:border-stone-800";
  const labelCls = "text-[10px] font-bold text-muted-foreground dark:text-muted-foreground/70 uppercase mb-1";
  return (
    <>
      <div className="flex flex-col sm:flex-row gap-3 mb-4">
        <div className="relative flex-1">
          <Search className={cn("absolute top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/70", isRtl ? "right-3" : "left-3")} />
          <Input placeholder={viewMode === "discover" ? tt("Search community entries...") : tt("Search entries...")} value={search} onChange={(e) => setSearch(e.target.value)}
            className={cn(inputCls, isRtl ? "pr-9" : "pl-9")} autoComplete="off" />
          {search && (
            <button onClick={() => setSearch("")} className={cn("absolute top-1/2 -translate-y-1/2 text-muted-foreground/70 hover:text-muted-foreground", isRtl ? "left-2.5" : "right-2.5")}>
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
        <Combobox value={category} onChange={setCategory} ariaLabel={tt("Category")} placeholder={tt("Category")}
          width="w-full sm:w-44" className={inputCls} clearable={false}
          options={CATEGORIES.map(({ value }) => ({ value, label: getCategoryLabel(t, value) }))} />
      </div>
      {showFilters && (
        <div className="bg-card dark:bg-stone-900/80 border border-border dark:border-stone-800 rounded-2xl p-4 mb-4 space-y-3 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-[10px] font-bold text-foreground/80 dark:text-muted-foreground/50 uppercase tracking-wider">{tt("Advanced Filters")}</p>
            {hasActiveFilters && <button onClick={clearAllFilters} className="text-xs font-semibold text-red-600 dark:text-red-400 hover:underline">{tt("Clear all")}</button>}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
            <div>
              <p className={labelCls}>{tt("Book")}</p>
              <Combobox value={bookName || "all"} onChange={value => setBookName(value === "all" ? "" : value)}
                ariaLabel={tt("Book")} placeholder={tt("All books")} width="w-full" className="h-9 text-xs" clearable={false}
                options={[{ value: "all", label: tt("All Books") }, ...BOOK_NAMES.map(value => ({ value, label: tt(value) }))]} />
            </div>
            {viewMode === "my" && (
              <div>
                <p className={labelCls}>{tt("Source")}</p>
                <Combobox value={source || "all"} onChange={value => setSource(value === "all" ? "" : value)}
                  ariaLabel={tt("Source")} placeholder={tt("All sources")} width="w-full" className="h-9 text-xs" clearable={false}
                  options={[{ value: "all", label: tt("All Sources") }, { value: "manual", label: tt("Manual") },
                    { value: "exegesis-lab", label: tt("Exegesis Lab") }]} />
              </div>
            )}
            <div>
                <p className={labelCls}>{tt("Strong's ID")}</p>
                <Input placeholder="e.g. G26, H7225" value={strongsId} onChange={(e) => setStrongsId(e.target.value)} className="h-9 text-xs rounded-xl bg-card dark:bg-stone-900 border-border dark:border-stone-800" autoComplete="off" />
            </div>
            <div>
                <p className={labelCls}>{tt("Start Date")}</p>
                <DatePicker valueFormat="string" value={startDate} onChange={setStartDate}
                  onClear={() => setStartDate('')} clearable placeholder={tt("Pick a date")} aria-label={tt("Start Date")}
                  className="h-9 text-xs rounded-xl bg-card dark:bg-stone-900 border-border dark:border-stone-800" />
            </div>
            <div>
                <p className={labelCls}>{tt("End Date")}</p>
                <DatePicker valueFormat="string" value={endDate} onChange={setEndDate}
                  onClear={() => setEndDate('')} clearable placeholder={tt("Pick a date")} aria-label={tt("End Date")}
                  className="h-9 text-xs rounded-xl bg-card dark:bg-stone-900 border-border dark:border-stone-800" />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
