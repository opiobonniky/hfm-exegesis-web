import { useState } from "react";
import { Button } from "@/components/ui/button";
import { tt } from "@/components/languages/hardcodedTranslate";
import { LAB_EDITOR_STEPS } from "../constants/labStudies";
import type { AdminLabStudyEditorModel } from "../hooks/useAdminLabStudyEditor";
import { LabStudyHeader } from "./LabStudyHeader";
import { LabStudyEditorDetails } from "./LabStudyEditorDetails";
import { LabStudyEditorSessions } from "./LabStudyEditorSessions";
import { LabStudyPreview, LabStudySessionList } from "./LabStudyPreview";

export function LabStudyEditorWorkspace({ data, actions }: AdminLabStudyEditorModel) {
  const [sessionToEdit, setSessionToEdit] = useState<number | null>(null);
  const last = LAB_EDITOR_STEPS.length - 1;
  const title = data.copy ? "Copy Lab Study" : data.edit ? "Edit Lab Study" : "Add Lab Study";

  function goToStep(step: number) {
    setSessionToEdit(null);
    actions.setStep(step);
  }

  return (
    <>
      <LabStudyHeader title={title} description="Prepare a guided study for Exegesis Lab." back={actions.back} />
      <div className="space-y-2 rounded-2xl border bg-card p-4">
        {data.preview.sessions.length ? (
          <p className="text-sm font-semibold">{tt("First Passage")}: {data.preview.sessions[0].reference}</p>
        ) : (
          <p className="text-sm text-muted-foreground">{tt("No sessions added yet. Add at least one session before publishing.")}</p>
        )}
        <progress aria-label={tt("Study completion")} className="block h-2 w-full accent-primary" value={data.completion} max={100} />
      </div>
      {data.error && <p role="alert" className="rounded-xl border border-destructive/30 p-3 text-sm text-destructive">{tt(data.error)}</p>}
      <fieldset disabled={data.pending} aria-busy={data.pending} className="min-w-0 space-y-4">
        <ol aria-label={tt("Editor steps")} className="grid grid-cols-3 gap-2">
          {LAB_EDITOR_STEPS.map((step, index) => (
            <li key={step}>
              <Button type="button" variant={index === data.step ? "default" : "outline"}
                aria-current={index === data.step ? "step" : undefined}
                className="h-auto min-h-10 w-full justify-start whitespace-normal text-start"
                onClick={() => goToStep(index)}>{index + 1}. {tt(step)}</Button>
            </li>
          ))}
        </ol>
        {data.step === 0 && <LabStudyEditorDetails data={data} actions={actions} />}
        {data.step === 1 && <LabStudyEditorSessions data={data} actions={actions} initialSession={sessionToEdit} />}
        {data.step === last && (
          <div className="grid items-start gap-4 lg:grid-cols-2">
            <LabStudyPreview study={data.preview} />
            <LabStudySessionList study={data.preview} onEdit={index => {
              setSessionToEdit(index);
              actions.setStep(1);
            }} />
          </div>
        )}
        <div className="flex flex-wrap justify-end gap-2">
          {data.step > 0 && <Button type="button" variant="outline" onClick={() => goToStep(data.step - 1)}>{tt("Previous")}</Button>}
          <Button type="button" variant={data.step === last ? "default" : "outline"} onClick={() => void actions.save()}>
            {tt(data.locked ? "Save Changes" : "Save Draft")}
          </Button>
          {data.step < last && <Button type="button" onClick={() => goToStep(data.step + 1)}>{tt("Continue")}</Button>}
          {data.step === last && data.edit && !data.locked && (
            <Button type="button" onClick={() => void actions.save(true)}>{tt("Publish")}</Button>
          )}
        </div>
      </fieldset>
    </>
  );
}
