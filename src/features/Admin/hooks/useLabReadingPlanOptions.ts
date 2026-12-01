import { useEffect, useState } from "react";
import { labStudiesApi } from "../services/labStudiesApi";
import type { LabReadingPlanOption } from "../types/labStudies";

export function useLabReadingPlanOptions() {
  const [query, setQuery] = useState("");
  const [options, setOptions] = useState<LabReadingPlanOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let ignore = false;
    setLoading(true);
    setError("");
    const timer = window.setTimeout(() => {
      void labStudiesApi.plans(query).then(
        list => { if (!ignore) setOptions(list); },
        (failure: Error) => { if (!ignore) setError(failure.message); },
      ).finally(() => { if (!ignore) setLoading(false); });
    }, 200);
    return () => { ignore = true; window.clearTimeout(timer); };
  }, [query, attempt]);

  return { data: { query, options, loading, error }, actions: { setQuery, retry: () => setAttempt(n => n + 1) } };
}
