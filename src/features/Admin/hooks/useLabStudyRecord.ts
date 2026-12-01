import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { labStudiesApi } from "../services/labStudiesApi";
import type { AdminLabStudy } from "../types/labStudies";

export function useLabStudyRecord() {
  const { state } = useLocation();
  const studyId = typeof state?.studyId === "string" ? state.studyId : "";
  const copy = state?.copy === true;
  const [record, setRecord] = useState<AdminLabStudy | null>(null);
  const [loading, setLoading] = useState(Boolean(studyId));
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!studyId) return;
    let ignore = false;
    setLoading(true);
    setError("");
    setRecord(null);
    void labStudiesApi.detail(studyId).then(
      (response) => { if (!ignore) setRecord(response); },
      (failure: Error) => { if (!ignore) setError(failure.message); },
    ).finally(() => { if (!ignore) setLoading(false); });
    return () => { ignore = true; };
  }, [studyId, attempt]);

  return {
    data: { studyId, record, copy, loading, error },
    actions: { reload: () => setAttempt(value => value + 1), setRecord },
  };
}
