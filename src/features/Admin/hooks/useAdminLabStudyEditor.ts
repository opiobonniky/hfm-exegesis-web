import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { routes } from "@/components/Routes/routes";
import { labStudiesApi } from "../services/labStudiesApi";
import type { AdminLabStudy, LabReadingPlan, LabStudyFields, LabStudyPassage, LabStudyPathway } from "../types/labStudies";
import { canonicalBook } from "@/features/DailyContent/helpers/editorContent";

const empty: LabStudyFields = {
  pathway: "reading-plan", title: "", purpose: "", scope: "", readingPlanId: null, sessions: [],
};

export function useAdminLabStudyEditor(record: AdminLabStudy | null, copy: boolean) {
  const navigate = useNavigate();
  const [form, setForm] = useState<LabStudyFields>(() => record ? {
    pathway: record.pathway, title: record.title, purpose: record.purpose, scope: record.scope,
    readingPlanId: record.readingPlanId, sessions: record.sessions,
  } : empty);
  const [plan, setPlan] = useState<LabReadingPlan | null>(record?.plan ?? null);
  const [step, setStep] = useState(0);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const busy = useRef(false);
  const edit = Boolean(record && !copy);
  const locked = edit && record?.status === "published";
  const linked = form.pathway === "reading-plan";
  const preview = {
    ...form,
    title: linked ? plan?.title || "" : form.title,
    purpose: linked ? plan?.description || form.purpose : form.purpose,
    sessions: form.sessions.map((session, index) => ({
      ...session,
      assignedReading: linked ? plan?.days.find(day => day.dayNumber === index + 1)
        ?.chapters.map(chapter => `${chapter.book} ${chapter.chapter}`).join(", ") : undefined,
    })),
  };
  const detailsReady = Boolean(preview.title.trim() && preview.purpose.trim() && form.scope.trim());
  const completion = Math.round((Number(detailsReady) + Number(form.sessions.length > 0)) / 2 * 100);

  function setField(key: "title" | "purpose" | "scope", value: string) {
    setForm(current => ({ ...current, [key]: value }));
  }

  function setPathway(pathway: LabStudyPathway) {
    setForm(current => ({ ...current, pathway, readingPlanId: pathway === "reading-plan" ? plan?.planId ?? null : null }));
  }

  async function selectPlan(planId: string) {
    if (busy.current) return;
    busy.current = true;
    setPending(true);
    setError("");
    try {
      const next = planId ? await labStudiesApi.plan(planId) : null;
      if (planId && !next) throw new Error("The selected reading plan no longer exists.");
      setPlan(next);
      setForm(current => {
        const shouldScaffold = Boolean(planId && next?.days?.length && current.sessions.length === 0);
        const sessions = shouldScaffold
          ? next!.days.map(day => {
              const chapter = day.chapters[0];
              if (!chapter) return null;
              const bookName = canonicalBook(chapter.book);
              return {
                bookName,
                chapter: chapter.chapter,
                verseStart: 1,
                verseEnd: 1,
                reference: `${bookName} ${chapter.chapter}:1`,
              };
            }).filter((session): session is LabStudyPassage => Boolean(session))
          : current.sessions;
        return { ...current, readingPlanId: next?.planId ?? null, sessions };
      });
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Could not load the reading plan.");
    } finally {
      busy.current = false;
      setPending(false);
    }
  }

  function setPassage(index: number, passage: LabStudyPassage) {
    setForm(current => {
      const sessions = [...current.sessions];
      sessions[index] = passage;
      return { ...current, sessions };
    });
  }

  function movePassage(index: number, offset: -1 | 1) {
    const target = index + offset;
    setForm(current => {
      const sessions = [...current.sessions];
      if (target < 0 || target >= sessions.length) return current;
      [sessions[index], sessions[target]] = [sessions[target], sessions[index]];
      return { ...current, sessions };
    });
  }

  async function save(publish = false) {
    if (busy.current) return;
    busy.current = true;
    setPending(true);
    setError("");
    try {
      const saved = await labStudiesApi.save({
        ...form, ...(edit && record && { studyId: record.id, revision: record.revision }), publish,
      });
      navigate(routes.adminLabStudyDetail.path, { state: { studyId: saved.id }, replace: true });
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Could not save the study.");
    } finally {
      busy.current = false;
      setPending(false);
    }
  }

  return {
    data: {
      form, preview, plan, step, error, pending, edit, locked, linked, completion, copy,
      publishedSessionCount: locked ? record.sessions.length : 0,
    },
    actions: {
      setStep, setField, setPathway, selectPlan, setPassage, movePassage, save,
      removePassage: (index: number) => setForm(current => ({
        ...current, sessions: current.sessions.filter((_, position) => position !== index),
      })),
      back: () => navigate(record
        ? routes.adminLabStudyDetail.path : routes.adminLabStudies.path,
      record ? { state: { studyId: record.id } } : undefined),
    },
  };
}

export type AdminLabStudyEditorModel = ReturnType<typeof useAdminLabStudyEditor>;
