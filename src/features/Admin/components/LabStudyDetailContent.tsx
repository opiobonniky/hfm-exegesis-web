import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { tt } from "@/components/languages/hardcodedTranslate";
import { LAB_STUDY_PATHWAYS, LAB_STUDY_STATUSES } from "../constants/labStudies";
import type { AdminLabStudyDetailModel } from "../hooks/useAdminLabStudyDetail";
import { labStudyPanel } from "../theme/labStudies";
import { LabStudyHeader } from "./LabStudyHeader";
import { LabStudyPreview, LabStudySessionList } from "./LabStudyPreview";
import { LabStudyRequestState } from "./LabStudyRequestState";

function LabStudyDetailSkeleton() {
  return (
    <>
      <p role="status" className="sr-only">{tt("Loading Lab study details…")}</p>
      <div aria-hidden="true" className="space-y-4">
        <Skeleton className="h-4 w-36" />
        <div className="grid items-start gap-4 lg:grid-cols-2">
          <div className={`${labStudyPanel} space-y-4`}>
            <Skeleton className="h-3 w-44" />
            <Skeleton className="h-6 w-56 max-w-full" />
            {[0, 1, 2].map(index => (
              <div key={index} className="space-y-2">
                <Skeleton className="h-3 w-24" />
                <Skeleton className="h-4 w-4/5" />
              </div>
            ))}
          </div>
          <div className={`${labStudyPanel} space-y-4`}>
            <Skeleton className="h-5 w-28" />
            {[0, 1, 2].map(index => (
              <div key={index} className="space-y-2 border-b pb-3 last:border-b-0">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-3 w-full" />
                <Skeleton className="h-3 w-3/4" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}

export function LabStudyDetailContent({ data, actions }: AdminLabStudyDetailModel) {
  const study = data.record;
  return (
    <>
      <LabStudyHeader title="Lab Study Details" description="Preview how readers will see this guided study." back={actions.back}>
        {study && (
          <div className="flex flex-wrap gap-2">
            {study.status !== "archived" && <Button type="button" variant="outline" disabled={data.pending} onClick={actions.edit}>{tt("Edit")}</Button>}
            <Button type="button" variant="outline" disabled={data.pending} onClick={actions.copy}>{tt("Copy to New Draft")}</Button>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button type="button" variant="ghost" size="icon" disabled={data.pending}
                  aria-label={tt("Delete Lab study")}
                  className="text-destructive hover:bg-destructive/10 hover:text-destructive">
                  <Trash2 className="h-4 w-4" />
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>{tt("Delete this Lab study?")}</AlertDialogTitle>
                  <AlertDialogDescription>
                    {tt("This permanently removes the study and cannot be undone. Studies with reader sessions must be archived instead.")}
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>{tt("Cancel")}</AlertDialogCancel>
                  <AlertDialogAction className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                    onClick={() => void actions.remove()}>{tt("Delete study")}</AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
            {study.status === "draft" && <Button type="button" disabled={data.pending} onClick={() => void actions.publish()}>{tt("Publish")}</Button>}
            {study.status === "published" && (
              <AlertDialog>
                <AlertDialogTrigger asChild><Button type="button" variant="outline" disabled={data.pending}>{tt("Archive")}</Button></AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>{tt("Archive this Lab study?")}</AlertDialogTitle>
                    <AlertDialogDescription>{tt("Readers will no longer be able to start this study from the catalog. Existing sessions and notes are kept.")}</AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>{tt("Cancel")}</AlertDialogCancel>
                    <AlertDialogAction onClick={() => void actions.archive()}>{tt("Archive study")}</AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            )}
          </div>
        )}
      </LabStudyHeader>
      {!data.studyId && <p role="status">{tt("Choose a study from the Lab Studies list.")}</p>}
      {data.loading ? <LabStudyDetailSkeleton /> : <LabStudyRequestState error={data.error} retry={actions.reload} />}
      {data.actionError && <p role="alert" className="text-sm text-destructive">{tt(data.actionError)}</p>}
      {study && (
        <div className="space-y-4">
          <p className="text-sm font-semibold text-muted-foreground">
            {tt(LAB_STUDY_PATHWAYS[study.pathway] ?? study.pathway)} · {tt(LAB_STUDY_STATUSES[study.status])}
          </p>
          {study.readingPlanId && !study.plan?.isActive && <p role="status" className="text-sm text-destructive">{tt("The linked reading plan is missing or inactive.")}</p>}
          <div className="grid items-start gap-4 lg:grid-cols-2">
            <LabStudyPreview study={study} />
            <LabStudySessionList study={study} showPassageText />
          </div>
        </div>
      )}
    </>
  );
}
