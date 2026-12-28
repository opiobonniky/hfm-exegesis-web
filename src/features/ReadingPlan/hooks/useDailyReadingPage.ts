import { useRouteData } from "@/hooks/useRouteData";
// useDailyReadingPage — comprehensive hook for DailyReading page
import { useState, useCallback, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import { useLanguage } from "@/components/languages/languageProvider";
import { useReadingPlanApi } from "../services";
import { tt } from '@/components/languages/hardcodedTranslate';

interface Chapter {
  id: number;
  bookName: string;
  chapter: number;
  chapterEnd?: number;
  verseStart?: number;
  verseEnd?: number;
}
interface Reflection { id: number; question: string; reflectionText: string; }
interface QuizQuestion { id: number; question: string; options: string[]; }
interface DailyAssignment {
  planId: string; dayNumber: number; chapters: Chapter[];
  reflectionPrompt: string; reflections: Reflection[];
  quizQuestions: QuizQuestion[]; ponderNotes: string;
}

const loadReflectionDrafts = (key: string | null): Record<number, string> => {
  if (!key) return {};
  try {
    return JSON.parse(localStorage.getItem(key) || "{}") ?? {};
  } catch {
    return {};
  }
};

export function useDailyReadingPage(readerId?: string) {
  const navigate = useNavigate();
  const params = useRouteData();
  const planId = params.get("planId") ?? undefined;
  const day = params.get("day") ?? undefined;
  const { t, isRtl } = useLanguage();
  const { toast } = useToast();
  const api = useReadingPlanApi();

  const [loading, setLoading] = useState(true);
  const [assignment, setAssignment] = useState<DailyAssignment | null>(null);
  const [notYetAdded, setNotYetAdded] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const [planTitle, setPlanTitle] = useState("");
  const [totalDays, setTotalDays] = useState(0);
  const [currentQ, setCurrentQ] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [isReviewing, setIsReviewing] = useState(false);
  const [grading, setGrading] = useState(false);
  const [answers, setAnswers] = useState<{ selected: number; correct: number }[]>([]);
  const [quizDone, setQuizDone] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedIds, setSubmittedIds] = useState<Set<number>>(new Set());
  const [showConfetti, setShowConfetti] = useState(false);
  const [lastAnswerCorrect, setLastAnswerCorrect] = useState<boolean | null>(null);
  const [revealedCorrectAnswer, setRevealedCorrectAnswer] = useState<number | null>(null);

  const dayNumber = Number(day) || 1;
  const reflectionKey = readerId && planId
    ? `reading-plan-reflections:v2:${JSON.stringify([readerId, planId, dayNumber])}` : null;
  const currentDayIdx = dayNumber - 1;

  const planTitleText = useMemo(() => planTitle || t.readingPlan?.dailyReading || "Daily Reading", [planTitle, t]);

  useEffect(() => {
    if (!planId) {
      setLoading(false);
      setNotYetAdded(true);
      return;
    }
    let cancelled = false;
    const load = async () => {
      setLoading(true);
      setNotYetAdded(false);
      try {
        const [res, planRes] = await Promise.all([
          api.getDailyAssignment({ planId, dayNumber }),
          api.getPlanDetail(planId).catch(() => null),
        ]);
        if (cancelled) return;
        if (res?.returnCode === 200 && res.returnData) {
          const rd = res.returnData as any;
          const reflectionDrafts = loadReflectionDrafts(reflectionKey);
          const normalized: DailyAssignment = {
            planId: rd.planId ?? planId,
            dayNumber: rd.dayNumber ?? dayNumber,
            chapters: (rd.chapters || []).map((c: any, i: number) => ({
              id: c.id ?? i,
              bookName: c.book ?? c.bookName ?? "",
              chapter: c.chapter ?? c.startChapter ?? c.chapterStart ?? 0,
              chapterEnd: c.endChapter ?? c.chapterEnd,
              verseStart: c.verseStart ?? c.startVerse ?? c.verse,
              verseEnd: c.verseEnd ?? c.endVerse ?? c.verseStart ?? c.startVerse ?? c.verse,
            })),
            reflectionPrompt: rd.title ?? "",
            reflections: (rd.reflectionQuestions || []).map((q: string, i: number) => ({
              id: i,
              question: q,
              reflectionText: reflectionDrafts[i] ?? "",
            })),
            quizQuestions: (rd.quizQuestions || []).map((q: any, i: number) => ({
              id: q.id ?? q.questionId ?? i,
              question: q.question ?? "",
              options: Array.isArray(q.options) ? q.options : [],
            })),
            ponderNotes: "",
          };
          setAssignment(normalized);
          if (planRes?.returnCode === 200 && planRes.returnData) {
            setPlanTitle(planRes.returnData.title || "Reading Plan");
            setTotalDays(planRes.returnData.total_days || 0);
          } else {
            setPlanTitle("Reading Plan");
          }
          if (typeof rd.completed === "boolean") setIsCompleted(rd.completed);
        } else {
          setNotYetAdded(true);
        }
      } catch {
        if (!cancelled) setNotYetAdded(true);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();
    return () => { cancelled = true; };
  }, [planId, dayNumber, api, reflectionKey]);

  const updateReflectionAnswer = useCallback((id: number, value: string) => {
    setAssignment((current) => {
      if (!current || !planId) return current;
      const reflections = current.reflections.map((reflection) =>
        reflection.id === id ? { ...reflection, reflectionText: value } : reflection,
      );
      try {
        if (reflectionKey) localStorage.setItem(
          reflectionKey,
          JSON.stringify(Object.fromEntries(reflections.map((reflection) => [reflection.id, reflection.reflectionText]))),
        );
      } catch {
        // Local storage may be unavailable in private browsing modes.
      }
      return { ...current, reflections };
    });
  }, [reflectionKey, planId]);

  const openBibleReading = useCallback((chapter: Chapter) => {
    if (!chapter.bookName || chapter.chapter < 1) return;
    navigate("/bible-reader", {
      state: { book: chapter.bookName, chapter: chapter.chapter, ref: "reading-plan", verse: chapter.verseStart },
    });
  }, [navigate]);

  const handleSelectAnswer = useCallback(async (optionIndex: number) => {
    const question = assignment?.quizQuestions[currentQ];
    if (!planId || !question || showResult || isReviewing || grading) return;
    setGrading(true);
    try {
      const result = await api.submitAnswer({ planId, dayNumber, questionId: question.id, userAnswer: optionIndex });
      const correct = result.returnData?.correctAnswer;
      if (result.returnCode !== 200 || !Number.isInteger(correct) || correct < 0 || correct >= question.options.length) {
        throw new Error("Invalid grading response");
      }
      setAnswers(previous => [...previous, { selected: optionIndex, correct }]);
      setSelected(optionIndex);
      setShowResult(true);
      setLastAnswerCorrect(correct === optionIndex);
      setRevealedCorrectAnswer(correct);
      if (correct === optionIndex) setCorrectCount(c => c + 1);
    } catch {
      toast({ title: tt("Submission failed"), variant: "destructive" });
    } finally {
      setGrading(false);
    }
  }, [api, planId, dayNumber, showResult, isReviewing, grading, assignment, currentQ, toast]);

  const handleNextQuestion = useCallback(() => {
    if (!assignment) return;
    const quiz = assignment.quizQuestions;
    if (currentQ < quiz.length - 1) {
      setCurrentQ((c) => c + 1);
      setSelected(null);
      setShowResult(false);
      setLastAnswerCorrect(null);
      setRevealedCorrectAnswer(null);
    } else {
      setQuizDone(true);
      setIsReviewing(false);
    }
  }, [assignment, currentQ]);

  const handleRetryQuiz = useCallback(() => {
    setAnswers([]);
    setCurrentQ(0);
    setSelected(null);
    setShowResult(false);
    setQuizDone(false);
    setCorrectCount(0);
    setIsReviewing(false);
    setLastAnswerCorrect(null);
    setRevealedCorrectAnswer(null);
  }, []);

  const handleReviewQuiz = useCallback(() => {
    setCurrentQ(0);
    setIsReviewing(true);
  }, []);

  const handleSubmitDay = useCallback(async () => {
    if (!planId || isSubmitting) return;
    setIsSubmitting(true);
    try {
      const res = await api.completeDay({ planId, dayNumber });
      if (res?.returnCode === 200) {
        setIsCompleted(true);
        setSubmittedIds((prev) => new Set(prev).add(dayNumber));
        setShowConfetti(true);
        toast({ title: tt("Day completed!") });
      } else toast({ title: res?.returnMessage || tt("Submission failed"), variant: "destructive" });
    } catch {
      toast({ title: tt("Submission failed"), variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  }, [planId, dayNumber, isSubmitting, toast, api]);

  useEffect(() => {
    if (showConfetti) {
      const timer = setTimeout(() => setShowConfetti(false), 3000);
      return () => clearTimeout(timer);
    }
  }, [showConfetti]);

  const allReflectionsAnswered = useMemo(() => {
    if (!assignment?.reflections?.length) return true;
    return assignment.reflections.every((reflection) => reflection.reflectionText.trim().length > 0);
  }, [assignment?.reflections]);

  const canComplete = isCompleted || (allReflectionsAnswered && (quizDone || !assignment?.quizQuestions?.length));

  const incompleteMessage = !allReflectionsAnswered
    ? "Answer each reflection before completing this day."
    : !quizDone && assignment?.quizQuestions?.length
      ? "Finish the quiz before completing this day."
      : undefined;
  const chapters = assignment?.chapters || [];
  const reflections = assignment?.reflections || [];
  const quizQuestions = assignment?.quizQuestions || [];

  return {
    data: {
      navigate,
      isRtl,
      loading,
      assignment,
      chapters,
      reflections,
      quizQuestions,
      notYetAdded,
      isCompleted,
      planTitle: planTitleText,
      totalDays,
      dayNumber,
      currentDayIdx,
      currentQ,
      selected: isReviewing ? answers[currentQ]?.selected : selected,
      showResult: isReviewing || showResult,
      grading,
      isReviewing,
      quizDone,
      correctCount,
      isSubmitting,
      submittedIds,
      showConfetti,
      lastAnswerCorrect,
      revealedCorrectAnswer: isReviewing ? answers[currentQ]?.correct : revealedCorrectAnswer,
      allReflectionsAnswered,
      canComplete,
      incompleteMessage,
    },
    actions: {
      updateReflectionAnswer,
      openBibleReading,
      handleSelectAnswer,
      handleNextQuestion,
      handleRetryQuiz,
      handleReviewQuiz,
      handleSubmitDay,
      setCurrentQ,
      setSelected,
      setShowConfetti,
    },
  };
}

export type DailyReadingPageModel = ReturnType<typeof useDailyReadingPage>;
