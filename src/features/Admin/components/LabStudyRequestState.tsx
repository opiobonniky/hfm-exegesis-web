import { Button } from "@/components/ui/button";
import { tt } from "@/components/languages/hardcodedTranslate";
import { labStudyPanel } from "../theme/labStudies";

export function LabStudyRequestState({ loading, error, retry }: { loading?: boolean; error?: string; retry: () => void }) {
  if (loading) return <p role="status" className={labStudyPanel}>{tt("Loading Lab studies…")}</p>;
  if (!error) return null;
  return (
    <div role="alert" className={labStudyPanel}>
      <p className="mb-3 text-sm text-destructive">{tt(error)}</p>
      <Button type="button" variant="outline" onClick={retry}>{tt("Retry")}</Button>
    </div>
  );
}
