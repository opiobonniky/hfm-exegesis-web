// AddBookPrologueContextForm — author, audience, dates, history and chapter events.
import { Globe2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { AddBookPrologueModel } from "../types";
import { PROLOGUE_CONTENT_MAX } from "../constants";
import { CharCount } from "@/features/DailyContent/components/CharCount";
import { tt } from '@/components/languages/hardcodedTranslate';
import { AddBookPrologueChapterEvents } from "./AddBookPrologueChapterEvents";

interface Props {
  state: AddBookPrologueModel;
}

export function AddBookPrologueContextForm({ state: h }: Props) {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 text-sky-600 dark:text-sky-400">
        <Globe2 className="h-4 w-4" />
        <span className="text-sm font-medium">{tt("Historical & contextual info")}</span>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label className="text-sm font-medium text-foreground">{tt("Author")}</Label>
          <Input
            placeholder={tt("e.g. Moses")}
            value={h.form.author}
            onChange={(e) => h.updateField("author", e.target.value)}
            className="border-border bg-background text-foreground placeholder:text-muted-foreground"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="prologue-chapters" className="text-sm font-medium text-foreground">{tt("Number of Chapters")}</Label>
          <Input
            id="prologue-chapters"
            readOnly
            value={h.form.chapters}
            className="border-border bg-background text-foreground placeholder:text-muted-foreground"
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label className="text-sm font-medium text-foreground">{tt("Author detail")}</Label>
        <Textarea
          placeholder={tt("Background about the author...")}
          value={h.form.authorDetail}
          onChange={(e) => h.updateField("authorDetail", e.target.value)}
          rows={3}
          className="border-border bg-background text-foreground placeholder:text-muted-foreground"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="prologue-audience">{tt("Who The Book Was Written To")}</Label>
        <Textarea
          id="prologue-audience"
          rows={3}
          placeholder={tt("e.g. The people of Israel during the wilderness journey")}
          value={h.form.audience}
          onChange={e => h.updateField("audience", e.target.value)}
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="prologue-date" className="text-sm font-medium text-foreground">{tt("Date written")}</Label>
          <Input
            id="prologue-date"
            placeholder={tt("e.g. ~1446 BC")}
            value={h.form.dateWritten}
            onChange={(e) => h.updateField("dateWritten", e.target.value)}
            className="border-border bg-background text-foreground placeholder:text-muted-foreground"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="prologue-location" className="text-sm font-medium text-foreground">{tt("Location written")}</Label>
          <Input
            id="prologue-location"
            placeholder={tt("e.g. Sinai Wilderness")}
            value={h.form.locationWritten}
            onChange={(e) => h.updateField("locationWritten", e.target.value)}
            className="border-border bg-background text-foreground placeholder:text-muted-foreground"
          />
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <Label htmlFor="prologue-background" className="text-sm font-medium text-foreground">{tt("Background and History")}</Label>
          <CharCount value={h.form.background} max={PROLOGUE_CONTENT_MAX} />
        </div>
        <Textarea
          id="prologue-background"
          placeholder={tt("Historical and cultural context...")}
          value={h.form.background}
          onChange={(e) => h.updateField("background", e.target.value)}
          rows={4}
          className="border-border bg-background text-foreground placeholder:text-muted-foreground"
        />
      </div>

      <AddBookPrologueChapterEvents state={h} />
    </div>
  );
}
