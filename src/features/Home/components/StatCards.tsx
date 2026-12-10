// StatCards — stats row for dashboard
import { BookOpen, Star, BookMarked, PenLine, Heart, type LucideIcon } from "lucide-react";
import { tt } from '@/components/languages/hardcodedTranslate';

interface Stat { label: string; icon: LucideIcon; }

const STATS: Stat[] = [
  { label: tt("Chapters"), icon: BookOpen },
  { label: tt("Highlights"), icon: Star },
  { label: tt("Notes"), icon: BookMarked },
  { label: tt("Journal"), icon: PenLine },
  { label: tt("Favorites"), icon: Heart },
];

interface Props { chaptersRead: number; highlights: number; notes: number; journalEntries: number; favorites: number; }

export function StatCards({ chaptersRead, highlights, notes, journalEntries, favorites }: Props) {
  const values = [chaptersRead, highlights, notes, journalEntries, favorites];
  return (
    <section aria-label={tt("Your study statistics")} className="overflow-hidden rounded-2xl border border-[#d8d2c4] bg-[#faf8f2] dark:border-white/10 dark:bg-[#111b24]">
      <div className="grid grid-cols-2 gap-px bg-[#e2ddd2] [@container(min-width:30rem)]:grid-cols-5 dark:bg-white/10">
      {STATS.map((s, i) => (
        <div key={s.label} className="flex min-h-14 min-w-0 items-center gap-2 bg-[#faf8f2] p-2.5 last:col-span-2 [@container(min-width:30rem)]:flex-col [@container(min-width:30rem)]:items-start [@container(min-width:30rem)]:last:col-span-1 [@container(min-width:42rem)]:min-h-16 [@container(min-width:42rem)]:flex-row [@container(min-width:42rem)]:items-center dark:bg-[#111b24]">
          <div className="flex size-7 shrink-0 items-center justify-center rounded-full bg-[#ebe6da] text-[#785724] dark:bg-white/10 dark:text-[#d7aa62]">
            <s.icon className="h-4 w-4" strokeWidth={1.8} />
          </div>
          <div className="min-w-0">
            <span className="block break-words font-serif text-lg font-semibold leading-none text-[#173346] sm:text-xl dark:text-[#f5f0e5]">{values[i]}</span>
            <span className="mt-1 block break-words text-xs font-medium leading-tight text-muted-foreground">{s.label}</span>
          </div>
        </div>
      ))}
      </div>
    </section>
  );
}
