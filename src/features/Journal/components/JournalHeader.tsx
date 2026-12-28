import { BookText, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { tt } from "@/components/languages/hardcodedTranslate";

export function JournalHeader({ onCreate, isDiscover = false }: { onCreate: () => void; isDiscover?: boolean }) {
  return <header className="border-b bg-card/70"><div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-4 py-3 sm:gap-4 sm:px-6 sm:py-6 lg:px-8">
    <div className="flex min-w-0 items-center gap-2 sm:gap-3"><div className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary sm:size-12 sm:rounded-2xl"><BookText className="size-5 sm:size-6" /></div><div className="min-w-0"><p className="text-[10px] font-semibold uppercase tracking-widest text-primary sm:text-xs">{tt("Journal")}</p><h1 className="truncate text-lg font-bold sm:text-2xl">{tt(isDiscover ? "Community" : "My Journal")}</h1><p className="mt-1 hidden text-sm text-muted-foreground sm:block">{tt("A record of God's work in your story")}</p></div></div>
    {!isDiscover && <Button onClick={onCreate} aria-label={tt("New Reflection")} className="size-11 shrink-0 rounded-full p-0 sm:h-10 sm:w-auto sm:gap-2 sm:rounded-xl sm:px-4"><Plus className="size-5 sm:size-4" /><span className="hidden sm:inline">{tt("New Reflection")}</span></Button>}
  </div></header>;
}
