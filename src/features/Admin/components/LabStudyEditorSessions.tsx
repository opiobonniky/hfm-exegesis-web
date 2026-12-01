import { useState } from "react";
import { ArrowDown, ArrowUp, Check, Pencil, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { tt } from "@/components/languages/hardcodedTranslate";
import { canonicalBook } from "@/features/DailyContent/helpers/editorContent";
import { LabStudyPassagePicker } from "./LabStudyPassagePicker";
import { LabStudySessionText } from "./LabStudyPassageText";
import type { AdminLabStudyEditorModel } from "../hooks/useAdminLabStudyEditor";
import { labStudyPanel } from "../theme/labStudies";

export function LabStudyEditorSessions({ data, actions, initialSession = null }: AdminLabStudyEditorModel & {
  initialSession?: number | null;
}) {
  const [editing, setEditing] = useState(initialSession);
  const sessions = data.preview.sessions;
  const bookByBook = data.form.pathway === "book-by-book";
  const currentPassage = editing === null ? undefined : sessions[editing];
  const versesOnly = editing !== null && editing < data.publishedSessionCount;
  const fixedBook = versesOnly ? currentPassage?.bookName
    : bookByBook ? sessions.find((_, index) => index !== editing)?.bookName : undefined;
  const days = data.plan?.days ?? [];
  const nextDay = days.find(day => day.dayNumber === sessions.length + 1);
  const assignedChapters = data.linked ? days.find(day => day.dayNumber === (editing ?? -1) + 1)?.chapters ?? [] : undefined;
  const trimmingPublished = sessions.length < data.publishedSessionCount;
  const canAdd = !trimmingPublished && sessions.length < 365 && (!data.linked || (data.plan?.isActive && !!nextDay?.chapters.length));

  const picker = editing !== null && (
    <LabStudyPassagePicker sessionNumber={editing + 1}
      initialPassage={currentPassage} fixedBook={fixedBook && canonicalBook(fixedBook)} versesOnly={versesOnly}
      assignedChapters={versesOnly ? undefined : assignedChapters} onSelect={passage => actions.setPassage(editing, passage)} />
  );
  const rows = editing === sessions.length ? [...sessions, null] : sessions;

  return (
    <section className={`${labStudyPanel} space-y-4`}>
      <h3 className="text-lg font-semibold">{tt("Sessions")}</h3>
      <p className="text-sm text-muted-foreground">{tt("The first session becomes the passage shown on the onboarding card.")}</p>
      {data.locked && <p className="text-sm text-muted-foreground">
        {tt("You can edit verse ranges or add and remove sessions at the end. Published studies must keep at least one session. To remove an earlier session, copy the study to a new draft.")}
      </p>}
      {data.linked && data.plan && (
        <p className="text-sm text-muted-foreground">{tt("Paired")} {sessions.length} / {data.plan.totalDays} {tt("days")}</p>
      )}
      {!data.locked && data.linked && sessions.length > 0 && (
        <p className="text-sm text-muted-foreground">{tt("Each session follows its reading-plan day. Choose a focus passage from one of that day’s assigned chapters.")}</p>
      )}
      {!data.locked && bookByBook && <p className="text-sm text-muted-foreground">
        {tt("Book by Book follows one Bible book. To use passages from several books, choose Topical Study or Bible Survey in Study Details.")}
      </p>}
      {rows.length > 0 && <ol className="space-y-2">
        {rows.map((session, index) => (
          <li key={index} className="space-y-3 rounded-xl border p-3 text-sm">
            {session && (
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <strong>{index + 1}. {session.reference}</strong>
                  {session.assignedReading && <p className="mt-1 text-muted-foreground">{tt("Assigned reading")}: {session.assignedReading}</p>}
                </div>
                <div className="flex flex-wrap gap-1">
                  {!data.locked && !data.linked && index > 0 && (
                    <Button type="button" variant="ghost" size="icon" title={tt("Move up")}
                      aria-label={`${tt("Move up")} ${session.reference}`} onClick={() => { setEditing(null); actions.movePassage(index, -1); }}>
                      <ArrowUp aria-hidden="true" />
                    </Button>
                  )}
                  {!data.locked && !data.linked && index < sessions.length - 1 && (
                    <Button type="button" variant="ghost" size="icon" title={tt("Move down")}
                      aria-label={`${tt("Move down")} ${session.reference}`} onClick={() => { setEditing(null); actions.movePassage(index, 1); }}>
                      <ArrowDown aria-hidden="true" />
                    </Button>
                  )}
                  <Button type="button" variant="outline" size="icon" aria-expanded={editing === index}
                    title={tt(editing === index ? "Done editing session" : "Edit session")}
                    aria-label={`${tt(editing === index ? "Done editing session" : "Edit session")} ${index + 1}`}
                    onClick={() => setEditing(editing === index ? null : index)}>
                    {editing === index ? <Check aria-hidden="true" /> : <Pencil aria-hidden="true" />}
                  </Button>
                  {(data.locked ? sessions.length > 1 && index === sessions.length - 1
                    : !data.linked || index === sessions.length - 1) && (
                    <Button type="button" variant="ghost" size="icon" title={tt("Remove session")}
                      aria-label={`${tt("Remove session")} ${index + 1}`}
                      className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                      onClick={() => { setEditing(null); actions.removePassage(index); }}>
                      <Trash2 aria-hidden="true" />
                    </Button>
                  )}
                </div>
              </div>
            )}
            {session && editing !== index && <LabStudySessionText key={session.reference} session={session} />}
            {editing === index && picker}
          </li>
        ))}
      </ol>}
      {canAdd && editing !== sessions.length && (
        <Button type="button" variant="outline" onClick={() => setEditing(sessions.length)}>
          <Plus aria-hidden="true" /> {tt("Add session")}
        </Button>
      )}
      {!canAdd && (
        <p className="text-sm text-muted-foreground">
          {trimmingPublished ? tt("Save Changes to apply the removal before adding another session.")
            : data.linked && !data.plan?.isActive
            ? tt("Choose an active reading plan under Study Details first.")
            : data.linked && !(nextDay?.chapters.length)
               ? tt(sessions.length >= data.plan.totalDays ? "All reading-plan days are paired." : "The next reading-plan day has no assigned chapters.")
              : tt("This study has reached the session limit.")}
        </p>
      )}
    </section>
  );
}
