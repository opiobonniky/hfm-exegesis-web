import { BookOpen } from "lucide-react";
import type { Translations } from "@/components/languages/type";
import { Label } from "@/components/ui/label";
import { Combobox } from "@/components/ui/combobox";
import { TESTAMENTS } from "../constants";
import type { JournalTestament } from "../hooks/useJournalEntryPage";
import { FormCard } from "./FormCard";
import { tt } from '@/components/languages/hardcodedTranslate';

const SELECT_CLASS_NAME = "rounded-xl border-border dark:border-stone-800 bg-card dark:bg-stone-900 text-sm h-9";
const LABEL_CLASS_NAME = "text-xs font-medium text-foreground/80 dark:text-muted-foreground/50";

interface ScriptureLinkProps {
  t: Translations;
  testament: JournalTestament;
  bookName: string;
  chapter: string;
  verseNumber: string;
  books: string[];
  chapters: number[];
  verses: number[];
  onTestamentChange: (testament: string) => void;
  onBookChange: (bookName: string) => void;
  onChapterChange: (chapter: string) => void;
  onVerseChange: (verseNumber: string) => void;
  onOpenBibleReader: () => void;
}

export function ScriptureLink({
  t,
  testament,
  bookName,
  chapter,
  verseNumber,
  books,
  chapters,
  verses,
  onTestamentChange,
  onBookChange,
  onChapterChange,
  onVerseChange,
  onOpenBibleReader,
}: ScriptureLinkProps) {
  return (
    <FormCard title={t.journal.linkToScripture || tt("Link to Scripture")} icon={BookOpen}>
      <div className="space-y-3">
        <div className="space-y-1.5">
          <Label className={LABEL_CLASS_NAME}>{t.dailyVerse.testament || tt("Testament")}</Label>
          <Combobox value={testament} onChange={onTestamentChange} width="w-full" className={SELECT_CLASS_NAME} clearable={false}
            ariaLabel={tt("Testament")} placeholder={t.journal.selectTestament || tt("Select testament")}
            options={[{ value: "all", label: t.journal.allBooks || tt("All Books") },
              ...TESTAMENTS.map(({ value }) => ({ value, label: value === "Old" ? t.dailyVerse.oldTestament : t.dailyVerse.newTestament }))]} />
        </div>
        <div className="space-y-1.5">
          <Label className={LABEL_CLASS_NAME}>{t.dailyVerse.book || tt("Book")}</Label>
          <Combobox value={bookName} onChange={onBookChange} disabled={!testament} width="w-full" className={SELECT_CLASS_NAME} clearable={false}
            ariaLabel={tt("Book")} placeholder={t.dailyVerse.selectBook || tt("Select book")}
            options={books.map(value => ({ value, label: tt(value) }))} />
        </div>
        {bookName && chapters.length > 0 && (
          <div className="space-y-1.5">
            <Label className={LABEL_CLASS_NAME}>{t.dailyVerse.chapter || tt("Chapter")}</Label>
            <Combobox value={chapter} onChange={onChapterChange} width="w-full" className={SELECT_CLASS_NAME} clearable={false}
              ariaLabel={tt("Chapter")} placeholder={t.dailyVerse.selectChapter || tt("Select chapter")}
              options={chapters.map(item => ({ value: String(item), label: `${t.dailyVerse.chapter || "Chapter"} ${item}` }))} />
          </div>
        )}
        {chapter && verses.length > 0 && (
          <div className="space-y-1.5">
            <Label className={LABEL_CLASS_NAME}>{t.dailyVerse.verse || tt("Verse")}</Label>
            <Combobox value={verseNumber} onChange={onVerseChange} width="w-full" className={SELECT_CLASS_NAME} clearable={false}
              ariaLabel={tt("Verse")} placeholder={t.dailyVerse.selectVerse || tt("Select verse")}
              options={verses.map(item => ({ value: String(item), label: `${t.dailyVerse.verse || "Verse"} ${item}` }))} />
          </div>
        )}
        {bookName && (
          <button
            type="button"
            onClick={onOpenBibleReader}
            disabled={!bookName || !chapter}
            className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium border border-border dark:border-stone-800 bg-card dark:bg-stone-900 text-muted-foreground dark:text-muted-foreground/70 hover:bg-muted dark:hover:bg-stone-800 transition-colors disabled:opacity-40"
          >
            <BookOpen className="w-3.5 h-3.5" />
            {t.journal.openBibleReader || tt("Open in Bible Reader")}
          </button>
        )}
      </div>
    </FormCard>
  );
}
