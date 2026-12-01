import { useNavigate } from "react-router-dom";
import { routes } from "@/components/Routes/routes";
import { tt } from "@/components/languages/hardcodedTranslate";
import { useLabStudyRecord } from "../hooks/useLabStudyRecord";
import { useAdminLabStudyEditor } from "../hooks/useAdminLabStudyEditor";
import type { AdminLabStudy } from "../types/labStudies";
import { LabStudyHeader } from "./LabStudyHeader";
import { LabStudyRequestState } from "./LabStudyRequestState";
import { LabStudyEditorWorkspace } from "./LabStudyEditorWorkspace";
import { LabStudyEditorSkeleton } from "./LabStudyEditorSkeleton";

export function LabStudyEditorContent() {
  const navigate = useNavigate();
  const { data, actions } = useLabStudyRecord();
  const archived = data.record?.status === "archived" && !data.copy;
  if (data.loading || data.error || archived) {
    return (
      <>
        <LabStudyHeader title={data.copy ? "Copy Lab Study" : "Edit Lab Study"} description="Prepare a guided study for Exegesis Lab."
          back={() => navigate(routes.adminLabStudies.path)} />
        {data.loading ? <LabStudyEditorSkeleton /> : <LabStudyRequestState error={data.error} retry={actions.reload} />}
        {archived && <p role="status">{tt("This study is archived. Open its details to copy it to a new draft.")}</p>}
      </>
    );
  }
  return <Editor record={data.record} copy={data.copy} />;
}

function Editor({ record, copy }: { record: AdminLabStudy | null; copy: boolean }) {
  const model = useAdminLabStudyEditor(record, copy);
  return <LabStudyEditorWorkspace {...model} />;
}
