import { useMemo } from "react";
import { useLocation } from "react-router-dom";

/** In-memory adapter for screens that parse string fields. Never writes the URL. */
export function useRouteData() {
  const { state } = useLocation();
  return useMemo(() => {
    const fields = new URLSearchParams();
    for (const [key, value] of Object.entries(state ?? {})) {
      if (typeof value === "string" || typeof value === "number") fields.set(key, String(value));
    }
    return fields;
  }, [state]);
}
