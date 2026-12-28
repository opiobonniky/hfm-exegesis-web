import { useCallback } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { fmtDate } from "../helpers/contentDetailHelpers";
import type { DailyExegesisFull } from "../types";

export function useDailyExegesisDetail() {
  const navigate = useNavigate();
  const exegesis: DailyExegesisFull | null = useLocation().state?.exegesis ?? null;

  const goBack = useCallback(() => navigate(-1), [navigate]);
  const openEdit = useCallback(() => {
    if (!exegesis) return;
    navigate("/add-daily-exegesis", { state: { exegesis } });
  }, [exegesis, navigate]);

  return {
    data: {
      exegesis,
      displayDate: exegesis?.displayDate ? fmtDate(exegesis.displayDate) : "",
    },
    actions: {
      goBack,
      openEdit,
    },
  };
}
