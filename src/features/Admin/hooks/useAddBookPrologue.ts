// useAddBookPrologue — single-page add/edit editor hook for book prologues.
// Add and edit share one URL; edit mode is driven by the book name passed in
// router state so the path never changes between the two modes.
import { useState, useEffect, useCallback, useMemo } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import { BIBLE_BOOKS } from "@/data/staticData";
import { adminApi } from "../services/adminApi";
import { BIBLE_BOOK_CHAPTERS } from "@/features/Bible/constants";
import {
  PROLOGUE_STEP_ORDER,
  PROLOGUE_STEPS,
  PROLOGUE_FORM_EMPTY,
} from "../constants";
import { fetchBookPrologue, upsertBookPrologue } from "../services/bookProloguesApi";
import type { KeyScriptureEntry, PrologueEditorForm, PrologueStepId, AddBookPrologueModel } from "../types";
import { tt } from '@/components/languages/hardcodedTranslate';
import { useBibleEditions } from '@/hooks/useBibleEditions';
import { useLanguage } from '@/components/languages/languageProvider';

const cloneEmpty = (): PrologueEditorForm => ({
  ...PROLOGUE_FORM_EMPTY,
  applications: [],
  keyScriptures: [],
  mainThemes: [],
  keyPeople: [],
  keyVerses: [],
});
const validBook = (bookName: string) => BIBLE_BOOKS.some(book => book === bookName);

const toDisplayReference = (entry: Pick<KeyScriptureEntry, "bookName" | "chapter" | "verse" | "translation">): string => {
  if (!entry.bookName || entry.chapter == null || entry.verse == null) return "";
  const abbr = ["BSB", "KJV", "NIV", "ESV", "NASB", "NKJV", "NLT", "CSB"].includes(entry.translation)
    ? entry.translation
    : entry.translation || "";
  return `${entry.bookName} ${entry.chapter}:${entry.verse}${abbr ? ` (${abbr})` : ""}`;
};

export function useAddBookPrologue() {
  const { lang } = useLanguage();
  const editions = useBibleEditions(lang);
  const { toast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const stateBookName = (location.state as { bookName?: string } | null)?.bookName?.trim() || "";
  const isEditMode = Boolean(stateBookName);

  const [form, setForm] = useState<PrologueEditorForm>(cloneEmpty);
  const [loadingExisting, setLoadingExisting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [activeStep, setActiveStep] = useState<PrologueStepId>("basic");

  const currentStepIndex = useMemo(
    () => Math.max(0, PROLOGUE_STEP_ORDER.indexOf(activeStep)),
    [activeStep],
  );
  const currentStep = useMemo(
    () => PROLOGUE_STEP_ORDER[currentStepIndex] ?? "basic",
    [currentStepIndex],
  );

  // Completion checks per step
  const basicComplete = useMemo(
    () => validBook(form.bookName) && form.title.trim() !== "" && form.title.trim().length <= 300 && form.summary.trim() !== "",
    [form.bookName, form.title, form.summary],
  );
  const contextComplete = useMemo(
    () => Boolean(form.author.trim() || form.background.trim() || form.structure.some(section => section.title.trim())),
    [form.author, form.background, form.structure],
  );
  const themesComplete = useMemo(
    () => form.mainThemes.some(theme => theme.trim()) || form.applications.some(item => item.trim()) || form.lessons.trim() !== "",
    [form.mainThemes, form.applications, form.lessons],
  );

  const stepCompletion: Record<PrologueStepId, boolean> = useMemo(
    () => ({
      basic: basicComplete,
      context: contextComplete,
      themes: themesComplete,
      extra: form.keyScriptures.some((s) => s.text.trim()),
    }),
    [basicComplete, contextComplete, themesComplete, form.keyScriptures],
  );

  const completionPercent = useMemo(
    () =>
      Math.round(
        (Object.values(stepCompletion).filter(Boolean).length / PROLOGUE_STEP_ORDER.length) * 100,
      ),
    [stepCompletion],
  );

  const isValid = basicComplete && form.structure.every(section =>
    section.title.trim() || !(section.range.trim() || section.details.trim()),
  );

  const canAdvanceFromCurrent = useMemo(
    () =>
      currentStep === "basic"
        ? basicComplete
        : currentStep === "context"
          ? true
          : currentStep === "themes"
            ? true
            : true,
    [currentStep, basicComplete],
  );

  const goToStep = useCallback((stepId: PrologueStepId) => setActiveStep(stepId), []);
  const goNext = useCallback(() => {
    const nextIndex = Math.min(PROLOGUE_STEP_ORDER.length - 1, currentStepIndex + 1);
    if (nextIndex !== currentStepIndex) goToStep(PROLOGUE_STEP_ORDER[nextIndex]);
  }, [currentStepIndex, goToStep]);
  const goPrevious = useCallback(() => {
    const prevIndex = Math.max(0, currentStepIndex - 1);
    if (prevIndex !== currentStepIndex) goToStep(PROLOGUE_STEP_ORDER[prevIndex]);
  }, [currentStepIndex, goToStep]);

  // Load an existing prologue, or reset to a blank form when the same editor
  // page is reused for a new book. A direct visit without state creates a new
  // overview; the list and detail screens pass the book name in state.
  useEffect(() => {
    setActiveStep("basic");
    if (!stateBookName) {
      setForm(cloneEmpty());
      setLoadingExisting(false);
      return;
    }
    let active = true;
    setLoadingExisting(true);
    fetchBookPrologue(stateBookName)
      .then((data) => {
        if (!active) return;
        if (!data) {
          toast({ title: tt("Not found"), variant: "destructive" });
          navigate("/admin/book-prologues");
          return;
        }
        setForm(data);
      })
      .catch(() => {
        if (!active) return;
        toast({ title: tt("Failed to load"), variant: "destructive" });
        navigate("/admin/book-prologues");
      })
      .finally(() => { if (active) setLoadingExisting(false); });
    return () => { active = false; };
  }, [stateBookName]); // eslint-disable-line react-hooks/exhaustive-deps

  const updateField = useCallback(
    <K extends keyof PrologueEditorForm>(key: K, value: PrologueEditorForm[K]) => {
      setForm((prev) => key === "bookName"
        ? { ...prev, bookName: String(value), chapters: String(BIBLE_BOOK_CHAPTERS[value as keyof typeof BIBLE_BOOK_CHAPTERS] ?? "") }
        : { ...prev, [key]: value });
    },
    [],
  );

  // Array field helpers
  const updateArrayItem = useCallback(
    (field: keyof PrologueEditorForm, index: number, value: string) => {
      setForm((prev) => {
        const arr = [...(prev[field] as unknown as string[])];
        arr[index] = value;
        return { ...prev, [field]: arr };
      });
    },
    [],
  );
  const addArrayItem = useCallback((field: keyof PrologueEditorForm) => {
    setForm((prev) => ({
      ...prev,
      [field]: [...(prev[field] as unknown as string[]), ""],
    }));
  }, []);
  const removeArrayItem = useCallback((field: keyof PrologueEditorForm, index: number) => {
    setForm((prev) => {
      const arr = [...(prev[field] as unknown as string[])];
      arr.splice(index, 1);
      return { ...prev, [field]: arr };
    });
  }, []);

  const removeKeyScripture = useCallback((index: number) => {
    setForm((prev) => ({
      ...prev,
      keyScriptures: prev.keyScriptures.filter((_, idx) => idx !== index),
    }));
  }, []);

  const addKeyScripture = useCallback(() => {
    setForm((prev) => ({
      ...prev,
      keyScriptures: [
        ...prev.keyScriptures,
        {
          bookName: "",
          chapter: null,
          verse: null,
          translation: editions.version,
          reference: "",
          text: "",
        },
      ],
    }));
  }, [editions.version]);

  const updateKeyScripture = useCallback(
    (index: number, patch: Partial<KeyScriptureEntry>) => {
      setForm((prev) => ({
        ...prev,
        keyScriptures: prev.keyScriptures.map((entry, i) => {
          if (i !== index) return entry;
          const next = { ...entry, ...patch };
          if (next.bookName && next.chapter != null && next.verse != null) {
            next.reference = toDisplayReference(next);
          }
          return next;
        }),
      }));
    },
    [],
  );

  const pickVerseForKeyScripture = useCallback(
    (index: number, verse: number) => {
      setForm((prev) => {
        const entry = prev.keyScriptures[index];
        if (!entry?.bookName || entry.chapter == null) return prev;
        adminApi
          .getVerse(entry.translation || "Berean", entry.bookName, entry.chapter, verse)
          .then((vd) => {
            updateKeyScripture(index, { verse, text: vd?.text || "" });
          })
          .catch(() => updateKeyScripture(index, { verse, text: "" }));
        return {
          ...prev,
          keyScriptures: prev.keyScriptures.map((e, i) =>
            i === index ? { ...e, verse } : e,
          ),
        };
      });
    },
    [updateKeyScripture],
  );

  const filteredBooks = useMemo(
    () =>
      form.bookName
        ? BIBLE_BOOKS.filter((b) => b.toLowerCase().includes(form.bookName.toLowerCase()))
        : [...BIBLE_BOOKS],
    [form.bookName],
  );

  const handleSave = useCallback(async () => {
    if (!isValid || saving) return;
    setSaving(true);
    try {
      const result = await upsertBookPrologue(form);
      if (result.ok) {
        toast({
          title: isEditMode ? "Updated" : "Created",
          description: `${form.bookName} prologue saved`,
        });
        navigate("/admin/book-prologues");
      } else {
        toast({ title: tt("Error"), description: result.message || "Failed to save", variant: "destructive" });
      }
    } catch (err) {
      toast({
        title: tt("Network error"),
        description: err instanceof Error ? err.message : "Failed to save",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  }, [form, isValid, saving, isEditMode, toast, navigate]);

  const goBack = useCallback(() => navigate("/admin/book-prologues"), [navigate]);
  const bookOptions = useMemo(
    () =>
      Object.keys(BIBLE_BOOK_CHAPTERS).map((name, index) => ({
        value: name,
        label: name,
        group: index < 39 ? "Old Testament" : "New Testament",
      })),
    [],
  );
  const chapterOptions = useMemo(
    () =>
      form.keyScriptures.map((entry) => {
        const count =
          BIBLE_BOOK_CHAPTERS[
            entry.bookName as keyof typeof BIBLE_BOOK_CHAPTERS
          ];
        return count ? Array.from({ length: count }, (_, index) => index + 1) : [];
      }),
    [form.keyScriptures],
  );

  return {
    data: {
      form,
      isEditMode,
      loadingExisting,
      saving,
      activeStep,
      currentStepIndex,
      currentStep,
      stepOrder: PROLOGUE_STEP_ORDER,
      steps: PROLOGUE_STEPS,
      stepCompletion,
      completionPercent,
      canAdvanceFromCurrent,
      isValid,
      filteredBooks,
      bookOptions,
      chapterOptions,
    },
    actions: {
      setActiveStep,
      goToStep,
      goNext,
      goPrevious,
      updateField,
      updateArrayItem,
      addArrayItem,
      removeArrayItem,
      removeKeyScripture,
      addKeyScripture,
      updateKeyScripture,
      pickVerseForKeyScripture,
      handleSave,
      goBack,
    },
  };
}
