import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { routes } from "@/components/Routes/routes";
import { labStudiesApi } from "../services/labStudiesApi";
import type { LabStudyResults } from "../types/labStudies";

export function useAdminLabStudies() {
  const navigate = useNavigate();
  const [filters, setFilters] = useState({ query: "", pathway: "", status: "", page: 1 });
  const [results, setResults] = useState<LabStudyResults | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let ignore = false;
    setLoading(true);
    setError("");
    const timer = window.setTimeout(() => {
      void labStudiesApi.list(filters).then(
        (response) => { if (!ignore) setResults(response); },
        (failure: Error) => { if (!ignore) setError(failure.message); },
      ).finally(() => { if (!ignore) setLoading(false); });
    }, 200);
    return () => { ignore = true; window.clearTimeout(timer); };
  }, [filters, attempt]);

  return {
    data: { filters, results, loading, error },
    actions: {
      filter: (key: "query" | "pathway" | "status", value: string) =>
        setFilters(current => ({ ...current, [key]: value, page: 1 })),
      setPage: (page: number) => setFilters(current => ({ ...current, page })),
      retry: () => setAttempt(value => value + 1),
      create: () => navigate(routes.addLabStudy.path),
      view: (studyId: string) => navigate(routes.adminLabStudyDetail.path, { state: { studyId } }),
      edit: (studyId: string) => navigate(routes.addLabStudy.path, { state: { studyId } }),
    },
  };
}

export type AdminLabStudiesModel = ReturnType<typeof useAdminLabStudies>;
