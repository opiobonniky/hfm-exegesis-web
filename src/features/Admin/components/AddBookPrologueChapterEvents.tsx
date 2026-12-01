import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { tt } from "@/components/languages/hardcodedTranslate";
import type { AddBookPrologueModel, PrologueEditorForm } from "../types";

type Section = PrologueEditorForm["structure"][number];

/** Legacy rows stored details as a single string; never let that blank the field. */
const asText = (value: Section["details"] | string | undefined) =>
  Array.isArray(value) ? value.join("\n") : value ?? "";

export function AddBookPrologueChapterEvents({ state }: { state: AddBookPrologueModel }) {
  const { structure } = state.form;
  const update = (index: number, patch: Partial<Section>) =>
    state.updateField("structure", structure.map((section, i) => i === index ? { ...section, ...patch } : section));

  return <section className="space-y-3 pb-2">
    <div className="flex flex-wrap items-end justify-between gap-2">
      <div>
        <h2 className="text-sm font-semibold">{tt("Key Events by Chapter")}</h2>
        <p className="text-xs text-muted-foreground">{tt("Group related chapters. Enter one event per line. Leave the range blank for an overall progression.")}</p>
      </div>
      <span className="rounded-full bg-muted px-2.5 py-1 text-[11px] font-medium text-muted-foreground">
        {structure.length} {tt("sections")}
      </span>
    </div>
    {structure.map((section, index) => {
      const range = section.range ?? "";
      const details = asText(section.details);
      const isOverall = !range.trim();
      return (
        <fieldset key={index} className="space-y-3 rounded-xl border p-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-medium">{tt("Chapter section")} {index + 1}</span>
            <span className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${isOverall ? "bg-sky-500/10 text-sky-700 dark:text-sky-300" : "bg-muted text-muted-foreground"}`}>
              {isOverall ? tt("Whole book") : `${tt("Chapters")} ${range}`}
            </span>
          </div>
          <div className="grid gap-3 sm:grid-cols-[9rem_minmax(0,1fr)]">
            <div className="space-y-1">
              <Label htmlFor={`chapter-range-${index}`}>{tt("Chapter range")}</Label>
              <Input
                id={`chapter-range-${index}`}
                placeholder={tt("e.g. 1–11")}
                value={range}
                onChange={e => update(index, { range: e.target.value })}
                aria-describedby={`chapter-range-hint-${index}`}
              />
              <p id={`chapter-range-hint-${index}`} className="text-[11px] text-muted-foreground">
                {isOverall
                  ? tt("Blank means this section describes the book as a whole.")
                  : tt("Chapter range covered by this section.")}
              </p>
            </div>
            <div className="space-y-1">
              <Label htmlFor={`chapter-title-${index}`}>{tt("Section title")}</Label>
              <Input
                id={`chapter-title-${index}`}
                placeholder={tt("e.g. Creation and Early Human History")}
                value={section.title ?? ""}
                onChange={e => update(index, { title: e.target.value })}
                required={Boolean(range.trim() || details.trim())}
              />
            </div>
          </div>
          <div className="space-y-1">
            <Label htmlFor={`chapter-events-${index}`}>{tt("Chapter events (one per line)")}</Label>
            <Textarea
              id={`chapter-events-${index}`}
              rows={4}
              placeholder={tt("1 — God creates the heavens and the earth.")}
              value={details}
              onChange={e => update(index, { details: e.target.value })}
            />
          </div>
          <Button type="button" size="sm" variant="ghost" onClick={() => state.updateField("structure", structure.filter((_, i) => i !== index))}>
            {tt("Remove section")}
          </Button>
        </fieldset>
      );
    })}
    <Button type="button" variant="outline" onClick={() => state.updateField("structure", [...structure, { range: "", title: "", details: "" }])}>
      {tt("Add chapter section")}
    </Button>
  </section>;
}
