import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { routes } from "@/components/Routes/routes";
import { labStudiesApi } from "../services/labStudiesApi";
import { useLabStudyRecord } from "./useLabStudyRecord";

export function useAdminLabStudyDetail() {
  const navigate = useNavigate();
  const { data, actions } = useLabStudyRecord();
  const [pending, setPending] = useState(false);
  const [actionError, setActionError] = useState("");
  const busy = useRef(false);

  async function updateStatus(publish: boolean) {
    const study = data.record;
    if (!study || busy.current) return;
    busy.current = true;
    setPending(true);
    setActionError("");
    try {
      if (publish) {
        actions.setRecord(await labStudiesApi.save({ ...study, studyId: study.id, publish: true }));
      } else {
        await labStudiesApi.archive(study.id, study.revision);
        actions.reload();
      }
    } catch (error) {
      setActionError(error instanceof Error ? error.message : "Could not update the study.");
    } finally {
      busy.current = false;
      setPending(false);
    }
  }

  async function removeStudy() {
    const study = data.record;
    if (!study || busy.current) return;
    busy.current = true;
    setPending(true);
    setActionError("");
    try {
      await labStudiesApi.remove(study.id, study.revision);
      navigate(routes.adminLabStudies.path);
    } catch (error) {
      setActionError(error instanceof Error ? error.message : "Could not delete the study.");
    } finally {
      busy.current = false;
      setPending(false);
    }
  }

  return {
    data: { ...data, pending, actionError },
    actions: {
      reload: () => { setActionError(""); actions.reload(); },
      back: () => navigate(routes.adminLabStudies.path),
      edit: () => navigate(routes.addLabStudy.path, { state: { studyId: data.studyId } }),
      copy: () => navigate(routes.addLabStudy.path, { state: { studyId: data.studyId, copy: true } }),
      publish: () => updateStatus(true),
      archive: () => updateStatus(false),
      remove: () => removeStudy(),
    },
  };
}

export type AdminLabStudyDetailModel = ReturnType<typeof useAdminLabStudyDetail>;
