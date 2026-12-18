import { Button } from "@/components/ui/button";
import { Combobox } from "@/components/ui/combobox";
import { Skeleton } from "@/components/ui/skeleton";
import { tt } from "@/components/languages/hardcodedTranslate";
import { LAB_STUDY_PATHWAYS, LAB_STUDY_STATUSES } from "../constants/labStudies";
import type { AdminLabStudiesModel } from "../hooks/useAdminLabStudies";
import { labStudyField, labStudyLabel, labStudyPanel } from "../theme/labStudies";
import { LabStudyRequestState } from "./LabStudyRequestState";

const columns = [
  { label: "Title", placeholder: "w-28" },
  { label: "Pathway", placeholder: "w-20" },
  { label: "First Passage", placeholder: "w-24" },
  { label: "Sessions", placeholder: "w-8" },
  { label: "Status", placeholder: "w-16 rounded-full" },
  { label: "Actions", placeholder: "w-20" },
];

export function LabStudyList({ data, actions }: AdminLabStudiesModel) {
  const { filters, results, loading, error } = data;
  const lastPage = Math.max(1, Math.ceil((results?.total ?? 0) / (results?.pageSize ?? 25)));
  return (
    <>
      <div className={`${labStudyPanel} grid gap-4 md:grid-cols-[2fr_1fr_1fr]`}>
        <label className={labStudyLabel}>
          <span>{tt("Search studies")}</span>
          <input type="search" className={labStudyField} value={filters.query} placeholder={tt("Search by study title")}
            onChange={event => actions.filter("query", event.target.value)} />
        </label>
        <label className={labStudyLabel}>
          <span>{tt("Pathway")}</span>
          <Combobox className={labStudyField} width="w-full" value={filters.pathway} onChange={value => actions.filter("pathway", value)}
            ariaLabel={tt("Pathway")} placeholder={tt("All pathways")} clearable={false}
            options={[{ value: "", label: tt("All pathways") },
              ...Object.entries(LAB_STUDY_PATHWAYS).map(([value, label]) => ({ value, label: tt(label) }))]} />
        </label>
        <label className={labStudyLabel}>
          <span>{tt("Status")}</span>
          <Combobox className={labStudyField} width="w-full" value={filters.status} onChange={value => actions.filter("status", value)}
            ariaLabel={tt("Status")} placeholder={tt("All statuses")} clearable={false}
            options={[{ value: "", label: tt("All statuses") },
              ...Object.entries(LAB_STUDY_STATUSES).map(([value, label]) => ({ value, label: tt(label) }))]} />
        </label>
      </div>
      {!loading && <LabStudyRequestState error={error} retry={actions.retry} />}
      {loading && <p role="status" className="sr-only">{tt("Loading Lab studies…")}</p>}
      {(loading || (!error && results)) && (
        <div className="overflow-x-auto rounded-2xl border bg-card">
          {!loading && !results?.items.length ? <p className="p-5 text-sm text-muted-foreground">{tt("No Lab studies match these filters.")}</p> : (
            <table aria-busy={loading} className="w-full min-w-[660px] text-start text-sm">
              <thead className="bg-muted/50">
                <tr>{columns.map(({ label }) =>
                  <th key={label} scope="col" className="px-4 py-3 text-start font-semibold">{tt(label)}</th>
                )}</tr>
              </thead>
              <tbody>
                {loading ? Array.from({ length: 5 }, (_, index) => (
                  <tr key={index} aria-hidden="true" className="h-14 border-t">
                    {columns.map(({ label, placeholder }) => (
                      <td key={label} className="px-4 py-3"><Skeleton className={`h-4 max-w-full ${placeholder}`} /></td>
                    ))}
                  </tr>
                )) : results?.items.map(study => (
                  <tr key={study.id} className="border-t">
                    <th scope="row" className="px-4 py-3 text-start">{study.title}</th>
                    <td className="px-4 py-3">{tt(LAB_STUDY_PATHWAYS[study.pathway] ?? study.pathway)}</td>
                    <td className="px-4 py-3">{study.firstPassage || tt("No sessions")}</td>
                    <td className="px-4 py-3">{study.sessionCount}</td>
                    <td className="px-4 py-3">{tt(LAB_STUDY_STATUSES[study.status])}</td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        <Button type="button" size="sm" variant="outline" onClick={() => actions.view(study.id)}>{tt("View")}</Button>
                        {study.status !== "archived" && <Button type="button" size="sm" variant="ghost" onClick={() => actions.edit(study.id)}>{tt("Edit")}</Button>}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
      {!loading && !error && (lastPage > 1 || filters.page > 1) && (
        <div className="flex flex-wrap items-center justify-end gap-3 text-sm">
          <Button type="button" variant="outline" disabled={filters.page === 1} onClick={() => actions.setPage(filters.page - 1)}>{tt("Previous")}</Button>
          <span>{filters.page} / {lastPage}</span>
          <Button type="button" variant="outline" disabled={filters.page >= lastPage} onClick={() => actions.setPage(filters.page + 1)}>{tt("Next")}</Button>
        </div>
      )}
    </>
  );
}
