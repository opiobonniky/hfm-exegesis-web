import { BookOpen, FileText } from "lucide-react";
import type { ChangeEventHandler } from "react";
import type { Translations } from "@/components/languages/type";
import { Input } from "@/components/ui/input";
import { Combobox } from "@/components/ui/combobox";
import { Textarea } from "@/components/ui/textarea";
import { CATEGORIES, MOODS, getCategoryLabel, getMoodLabel } from "../constants";
import { FormCard } from "./FormCard";
import { tt } from '@/components/languages/hardcodedTranslate';

const ENTRY_CATEGORIES = CATEGORIES.filter((category) => category.value !== "all");
const INPUT_CLASS_NAME = "rounded-xl border-border dark:border-stone-800 bg-card dark:bg-stone-900 text-sm text-foreground dark:text-stone-200";
const LABEL_CLASS_NAME = "text-xs font-medium text-foreground/80 dark:text-muted-foreground/50";
const SELECT_CLASS_NAME = "rounded-xl border-border dark:border-stone-800 bg-card dark:bg-stone-900 text-sm h-9";
const SERIF_STYLE = { fontFamily: "'Georgia', 'Times New Roman', serif" };

interface JournalEntryTitleFieldProps {
  t: Translations;
  title: string;
  onChange: ChangeEventHandler<HTMLInputElement>;
}

export function JournalEntryTitleField({ t, title, onChange }: JournalEntryTitleFieldProps) {
  return (
    <div className="space-y-1.5">
      <div className={LABEL_CLASS_NAME}>{t.journal.titleOptional || tt("Title (optional)")}</div>
      <Input
        aria-label={t.journal.titleOptional || tt("Title (optional)")}
        placeholder={t.journal.titlePlaceholder || tt("Give your reflection a title...")}
        value={title}
        onChange={onChange}
        className={INPUT_CLASS_NAME}
      />
    </div>
  );
}

interface JournalEntryContentFieldProps {
  t: Translations;
  content: string;
  wordCount: number;
  onChange: ChangeEventHandler<HTMLTextAreaElement>;
}

export function JournalEntryContentField({
  t,
  content,
  wordCount,
  onChange,
}: JournalEntryContentFieldProps) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <div className={LABEL_CLASS_NAME}>{t.journal.whatOnMind || tt("What's on your mind?")}</div>
        <div className="text-[11px] text-muted-foreground/70">
          <FileText className="w-3 h-3 inline mr-1" />
          {wordCount} {wordCount === 1 ? t.journal.word || tt("word") : t.journal.words || tt("words")}
        </div>
      </div>
      <Textarea
        aria-label={t.journal.whatOnMind || tt("What's on your mind?")}
        placeholder={t.journal.contentPlaceholder || tt("Write your thoughts, feelings, or reflections...")}
        value={content}
        onChange={onChange}
        className={`${INPUT_CLASS_NAME} min-h-[200px]`}
        style={SERIF_STYLE}
      />
    </div>
  );
}

interface JournalEntryCategoryFieldProps {
  t: Translations;
  category: string;
  onValueChange: (category: string) => void;
}

export function JournalEntryCategoryField({
  t,
  category,
  onValueChange,
}: JournalEntryCategoryFieldProps) {
  return (
    <div className="space-y-1.5">
      <div className={LABEL_CLASS_NAME}>{t.journal.promptCategory || tt("Category")}</div>
      <Combobox value={category} onChange={onValueChange} width="w-full" className={SELECT_CLASS_NAME} clearable={false}
        ariaLabel={tt("Category")} placeholder={tt("Category")}
        options={ENTRY_CATEGORIES.map(({ value }) => ({ value, label: getCategoryLabel(t, value) }))} />
    </div>
  );
}

interface JournalEntryMoodFieldProps {
  t: Translations;
  mood: string;
  onValueChange: (mood: string) => void;
}

export function JournalEntryMoodField({
  t,
  mood,
  onValueChange,
}: JournalEntryMoodFieldProps) {
  return (
    <div className="space-y-1.5">
      <div className={LABEL_CLASS_NAME}>{t.journal.howFeeling || tt("How are you feeling?")}</div>
      <Combobox value={mood} onChange={onValueChange} width="w-full" className={SELECT_CLASS_NAME} clearable={false}
        ariaLabel={tt("Mood")} placeholder={t.journal.selectMood || tt("Select mood")}
        options={MOODS.map(({ value, emoji }) => ({ value, label: `${emoji} ${getMoodLabel(t, value)}` }))} />
    </div>
  );
}

interface JournalEntryCoreFormProps {
  t: Translations;
  title: string;
  content: string;
  category: string;
  mood: string;
  wordCount: number;
  onTitleChange: ChangeEventHandler<HTMLInputElement>;
  onContentChange: ChangeEventHandler<HTMLTextAreaElement>;
  onCategoryChange: (category: string) => void;
  onMoodChange: (mood: string) => void;
}

export function JournalEntryCoreForm({
  t,
  title,
  content,
  category,
  mood,
  wordCount,
  onTitleChange,
  onContentChange,
  onCategoryChange,
  onMoodChange,
}: JournalEntryCoreFormProps) {
  return (
    <FormCard title={t.journal.journalEntry || tt("Journal Reflection")} icon={BookOpen}>
      <div className="space-y-4">
        <JournalEntryTitleField t={t} title={title} onChange={onTitleChange} />
        <JournalEntryContentField
          t={t}
          content={content}
          wordCount={wordCount}
          onChange={onContentChange}
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <JournalEntryCategoryField
            t={t}
            category={category}
            onValueChange={onCategoryChange}
          />
          <JournalEntryMoodField t={t} mood={mood} onValueChange={onMoodChange} />
        </div>
      </div>
    </FormCard>
  );
}
