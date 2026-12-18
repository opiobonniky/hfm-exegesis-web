import { Button } from "@/components/ui/button";
import { Combobox } from "@/components/ui/combobox";
import { tt } from "@/components/languages/hardcodedTranslate";
import { LAB_STUDY_PATHWAYS, LAB_STUDY_PLACEHOLDERS } from "../constants/labStudies";
import type { AdminLabStudyEditorModel } from "../hooks/useAdminLabStudyEditor";
import { useLabReadingPlanOptions } from "../hooks/useLabReadingPlanOptions";
import type { LabStudyPathway } from "../types/labStudies";
import { labStudyField, labStudyLabel, labStudyPanel } from "../theme/labStudies";
import { LabStudyRequestState } from "./LabStudyRequestState";

function ReadingPlanChooser({ data, actions }: AdminLabStudyEditorModel) {
  const { data: plans, actions: lookup } = useLabReadingPlanOptions();
  return (
    <div className="space-y-3 rounded-xl border p-3">
      <label className={labStudyLabel}>
        <span>{tt("Search active reading plans")}</span>
        <input type="search" className={labStudyField} value={plans.query} placeholder={tt("e.g. Hope in Three Days")}
          onChange={event => lookup.setQuery(event.target.value)} />
      </label>
      <p className="text-sm">{tt("Linked reading plan")}: {data.plan?.title || tt("None selected")}</p>
      <LabStudyRequestState loading={plans.loading} error={plans.error} retry={lookup.retry} />
      {!plans.loading && !plans.error && (
        plans.options.length ? <ul className="max-h-48 space-y-1 overflow-y-auto">
          {plans.options.map(plan => (
            <li key={plan.planId}>
              <Button type="button" variant="outline" aria-pressed={plan.planId === data.plan?.planId}
                className="h-auto w-full justify-start whitespace-normal text-start"
                onClick={() => void actions.selectPlan(plan.planId)}>
                {plan.title}
              </Button>
            </li>
          ))}
        </ul> : <p className="text-sm text-muted-foreground">{tt("No active plans match your search.")}</p>
      )}
    </div>
  );
}

export function LabStudyEditorDetails({ data, actions }: AdminLabStudyEditorModel) {
  const placeholders = LAB_STUDY_PLACEHOLDERS[data.form.pathway];
  return (
    <section className={`${labStudyPanel} space-y-4`}>
      <h3 className="text-lg font-semibold">{tt("Study Details")}</h3>
      <label className={labStudyLabel}>
        <span>{tt("Pathway")}</span>
        <Combobox className={labStudyField} width="w-full" disabled={data.locked} value={data.form.pathway}
          onChange={value => actions.setPathway(value as LabStudyPathway)} ariaLabel={tt("Pathway")}
          placeholder={tt("Pathway")} clearable={false}
          options={Object.entries(LAB_STUDY_PATHWAYS).map(([value, label]) => ({ value, label: tt(label) }))} />
      </label>
      {data.linked && (data.locked
        ? <p className="text-sm">{tt("Linked reading plan")}: {data.plan?.title || tt("Missing plan")}</p>
        : <ReadingPlanChooser data={data} actions={actions} />)}
      <label className={labStudyLabel}>
        <span>{tt("Title")}</span>
        <input className={labStudyField} value={data.preview.title} readOnly={data.linked} maxLength={160}
          placeholder={tt(placeholders.title)}
          onChange={event => actions.setField("title", event.target.value)} />
      </label>
      <label className={labStudyLabel}>
        <span>{tt("What this study helps you explore")}</span>
        <textarea className={labStudyField} rows={3} value={data.preview.purpose} maxLength={2000}
          readOnly={data.linked && Boolean(data.plan?.description)}
          placeholder={tt(placeholders.purpose)}
          onChange={event => actions.setField("purpose", event.target.value)} />
      </label>
      <label className={labStudyLabel}>
        <span>{tt("Scope")}</span>
        <textarea className={labStudyField} rows={3} value={data.form.scope} maxLength={2000}
          placeholder={tt(placeholders.scope)}
          onChange={event => actions.setField("scope", event.target.value)} />
      </label>
    </section>
  );
}
