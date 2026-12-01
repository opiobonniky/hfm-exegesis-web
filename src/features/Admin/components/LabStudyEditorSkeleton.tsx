import { Skeleton } from "@/components/ui/skeleton";
import { tt } from "@/components/languages/hardcodedTranslate";
import { LAB_EDITOR_STEPS } from "../constants/labStudies";
import { labStudyPanel } from "../theme/labStudies";

export function LabStudyEditorSkeleton() {
  return (
    <>
      <p role="status" className="sr-only">{tt("Loading Lab study editor…")}</p>
      <div aria-hidden="true" className="space-y-4">
        <div className={`${labStudyPanel} space-y-2`}>
          <Skeleton className="h-4 w-40" />
          <Skeleton className="h-2 w-full" />
        </div>
        <div className="grid grid-cols-3 gap-2">
          {LAB_EDITOR_STEPS.map(step => <Skeleton key={step} className="h-10 w-full rounded-lg" />)}
        </div>
        <div className={`${labStudyPanel} space-y-4`}>
          <Skeleton className="h-5 w-32" />
          {[0, 1, 2].map(index => (
            <div key={index} className="space-y-2">
              <Skeleton className="h-4 w-24" />
              <Skeleton className={index === 2 ? "h-20 w-full" : "h-10 w-full"} />
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
