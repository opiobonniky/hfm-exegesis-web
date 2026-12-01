import { Button } from "@/components/ui/button";
import { tt } from "@/components/languages/hardcodedTranslate";
import type { LabStudyFields } from "../types/labStudies";
import { labStudyPanel } from "../theme/labStudies";
import { LabStudySessionText } from "./LabStudyPassageText";

export function LabStudyPreview({ study }: { study: LabStudyFields }) {
  const first = study.sessions[0];
  return (
    <div className={labStudyPanel}>
      <p className="mb-3 text-xs font-bold uppercase tracking-wider text-muted-foreground">{tt("Mobile onboarding card preview")}</p>
      <h3 className="mb-3 text-xl font-semibold">{study.title || tt("Untitled study")}</h3>
      <dl className="space-y-3">
        <div><dt className="text-xs font-bold uppercase">{tt("What this study helps you explore")}</dt><dd className="mt-1 text-sm">{study.purpose || "—"}</dd></div>
        <div><dt className="text-xs font-bold uppercase">{tt("Scope")}</dt><dd className="mt-1 text-sm">{study.scope || "—"}</dd></div>
        {first && (
          <div>
            <dt className="text-xs font-bold uppercase">{tt("First Passage")}</dt>
            <dd className="mt-1 text-sm font-semibold">{first.reference}</dd>
            {first.assignedReading && <dd className="mt-1 text-sm text-muted-foreground">{tt("Assigned reading")}: {first.assignedReading}</dd>}
          </div>
        )}
        {!first && <p className="mt-1 text-sm text-muted-foreground">{tt("No sessions added yet.")}</p>}
      </dl>
    </div>
  );
}

export function LabStudySessionList({ study, onEdit, showPassageText = false }: {
  study: LabStudyFields; onEdit?: (index: number) => void; showPassageText?: boolean;
}) {
  return (
    <section className={labStudyPanel}>
      <h3 className="mb-3 font-semibold">{tt("Session order")}</h3>
      {study.sessions.length ? (
        <ol className="list-decimal space-y-2 ps-5 text-sm">
          {study.sessions.map((session, index) => (
            <li key={`${index}-${session.reference}`}>
              <strong>{session.reference}</strong>
              {onEdit && <Button type="button" variant="ghost" size="icon" className="ms-2" title={tt("Edit session")}
                aria-label={`${tt("Edit session")} ${index + 1}`} onClick={() => onEdit(index)}>
                <Pencil aria-hidden="true" />
              </Button>}
              {session.assignedReading && <p className="text-muted-foreground">{tt("Assigned reading")}: {session.assignedReading}</p>}
              {showPassageText && <LabStudySessionText session={session} />}
            </li>
          ))}
        </ol>
      ) : (
        <p className="text-sm text-muted-foreground">{tt("No sessions added yet. Add a session to define the study’s passage order.")}</p>
      )}
    </section>
  );
}
import { Pencil } from "lucide-react";
