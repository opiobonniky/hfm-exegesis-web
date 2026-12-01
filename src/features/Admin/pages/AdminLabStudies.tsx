import { Button } from "@/components/ui/button";
import { tt } from "@/components/languages/hardcodedTranslate";
import { AdminPageContent } from "../components/AdminPageContent";
import { LabStudyHeader } from "../components/LabStudyHeader";
import { LabStudyList } from "../components/LabStudyList";
import { useAdminLabStudies } from "../hooks/useAdminLabStudies";

export default function AdminLabStudies() {
  const model = useAdminLabStudies();
  return (
    <AdminPageContent className="space-y-5">
      <LabStudyHeader title="Lab Studies" description="Manage guided studies for all four Lab pathways.">
        <Button type="button" onClick={model.actions.create}>{tt("Add Lab Study")}</Button>
      </LabStudyHeader>
      <LabStudyList {...model} />
    </AdminPageContent>
  );
}
