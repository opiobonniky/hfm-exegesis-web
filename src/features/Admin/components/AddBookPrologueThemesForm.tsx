// AddBookPrologueThemesForm — step 3: lessons, applications, themes, people,
// key verses and the Christ connection.
import type { ReactNode } from "react";
import { BookOpen, Layers, Lightbulb, Sparkles, Users } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { AddBookPrologueModel } from "../types";
import { AddBookPrologueArrayField } from "./AddBookPrologueArrayField";
import { CharCount } from "@/features/DailyContent/components/CharCount";
import { PROLOGUE_CONTENT_MAX } from "../constants";
import { tt } from '@/components/languages/hardcodedTranslate';

interface Props {
  state: AddBookPrologueModel;
}

function SectionHeading({ icon, title, hint }: { icon: ReactNode; title: string; hint: string }) {
  return (
    <div className="flex items-start gap-2 border-t border-border/60 pt-5 first:border-0 first:pt-0">
      <span className="mt-0.5 text-sky-600 dark:text-sky-400">{icon}</span>
      <div>
        <h3 className="text-sm font-semibold text-foreground">{title}</h3>
        <p className="mt-0.5 text-xs text-muted-foreground">{hint}</p>
      </div>
    </div>
  );
}

export function AddBookPrologueThemesForm({ state: h }: Props) {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 text-sky-600 dark:text-sky-400">
        <Layers className="h-4 w-4" />
        <span className="text-sm font-medium">{tt("Lessons and applications")}</span>
      </div>

      <div className="space-y-5">
        <SectionHeading
          icon={<Lightbulb className="h-4 w-4" />}
          title={tt("Lessons")}
          hint={tt("What should readers learn about God, people and faithful living?")}
        />
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <Label htmlFor="prologue-lessons">{tt("Lessons")}</Label>
            <CharCount value={h.form.lessons} max={PROLOGUE_CONTENT_MAX} />
          </div>
          <Textarea
            id="prologue-lessons"
            rows={5}
            placeholder={tt("e.g. God keeps His promises even when people fail.")}
            value={h.form.lessons}
            onChange={e => h.updateField("lessons", e.target.value)}
          />
        </div>
        <AddBookPrologueArrayField
          label={tt("Key Application for Today")}
          field="applications"
          values={h.form.applications}
          onUpdate={(i, v) => h.updateArrayItem("applications", i, v)}
          onAdd={() => h.addArrayItem("applications")}
          onRemove={(i) => h.removeArrayItem("applications", i)}
          placeholder={tt("e.g. Trust God's sovereignty")}
        />

        <SectionHeading
          icon={<Sparkles className="h-4 w-4" />}
          title={tt("Themes and people")}
          hint={tt("Summarize the book's main ideas and the people readers should know.")}
        />
        <div className="space-y-2">
          <Label htmlFor="prologue-theme">{tt("Key theme")}</Label>
          <Input
            id="prologue-theme"
            placeholder={tt("e.g. Covenant faithfulness")}
            value={h.form.keyTheme}
            onChange={e => h.updateField("keyTheme", e.target.value)}
          />
        </div>
        <AddBookPrologueArrayField
          label={tt("Main themes")}
          field="mainThemes"
          values={h.form.mainThemes}
          onUpdate={(i, v) => h.updateArrayItem("mainThemes", i, v)}
          onAdd={() => h.addArrayItem("mainThemes")}
          onRemove={(i) => h.removeArrayItem("mainThemes", i)}
          placeholder={tt("e.g. Covenant faithfulness")}
        />
        <AddBookPrologueArrayField
          label={tt("Key people")}
          field="keyPeople"
          values={h.form.keyPeople}
          onUpdate={(i, v) => h.updateArrayItem("keyPeople", i, v)}
          onAdd={() => h.addArrayItem("keyPeople")}
          onRemove={(i) => h.removeArrayItem("keyPeople", i)}
          placeholder={tt("e.g. Abraham")}
        />

        <SectionHeading
          icon={<BookOpen className="h-4 w-4" />}
          title={tt("Key verses")}
          hint={tt("List the references readers can turn to for the book's central message.")}
        />
        <AddBookPrologueArrayField
          label={tt("Key verses")}
          field="keyVerses"
          values={h.form.keyVerses}
          onUpdate={(i, v) => h.updateArrayItem("keyVerses", i, v)}
          onAdd={() => h.addArrayItem("keyVerses")}
          onRemove={(i) => h.removeArrayItem("keyVerses", i)}
          placeholder={tt("e.g. Genesis 12:1")}
        />

        <SectionHeading
          icon={<Users className="h-4 w-4" />}
          title={tt("Connection to Christ")}
          hint={tt("Show how this book points forward to Jesus and the gospel.")}
        />
        <div className="space-y-2">
          <Label htmlFor="prologue-christ">{tt("Christ connection")}</Label>
          <Textarea
            id="prologue-christ"
            rows={3}
            placeholder={tt("e.g. The promised seed points to Jesus Christ.")}
            value={h.form.christConnection}
            onChange={e => h.updateField("christConnection", e.target.value)}
          />
        </div>
      </div>
    </div>
  );
}
