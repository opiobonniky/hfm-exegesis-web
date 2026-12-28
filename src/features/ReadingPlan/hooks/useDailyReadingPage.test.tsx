import { act, renderHook, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { expect, it, vi } from "vitest";
import { useDailyReadingPage } from "./useDailyReadingPage";

const api = vi.hoisted(() => ({
  getDailyAssignment: vi.fn().mockResolvedValue({ returnCode: 200, returnData: {
    reflectionQuestions: ["What did you notice?"],
    quizQuestions: [{ questionId: "42", question: "Which book?", options: ["John", "Romans"] }],
  } }),
  getPlanDetail: vi.fn().mockResolvedValue(null),
  submitAnswer: vi.fn().mockResolvedValue({ returnCode: 200, returnData: { correctAnswer: 1 } }),
}));
vi.mock("../services", () => ({ useReadingPlanApi: () => api }));
vi.mock("@/components/languages/languageProvider", () => ({ useLanguage: () => ({ t: {}, isRtl: false }) }));
vi.mock("@/components/languages/hardcodedTranslate", () => ({ tt: (v: string) => v }));
const wrapper = ({ children }: { children: React.ReactNode }) =>
  <MemoryRouter initialEntries={[{ pathname: "/daily-reading", state: { planId: "book", day: 3 } }]}>{children}</MemoryRouter>;

it("isolates reflections between readers and reviews the actual graded answer without resubmitting", async () => {
  localStorage.clear();
  const open = async (id: string) => {
    const view = renderHook(() => useDailyReadingPage(id), { wrapper });
    await waitFor(() => expect(view.result.current.data.loading).toBe(false));
    return view;
  };
  const first = await open("one");
  act(() => first.result.current.actions.updateReflectionAnswer(0, "private"));
  first.unmount();
  const second = await open("two");
  expect(second.result.current.data.reflections[0].reflectionText).toBe("");
  second.unmount();
  const { result } = await open("one");
  expect(result.current.data.reflections[0].reflectionText).toBe("private");
  await act(async () => result.current.actions.handleSelectAnswer(1));
  expect(api.submitAnswer).toHaveBeenCalledWith({ planId: "book", dayNumber: 3, questionId: "42", userAnswer: 1 });
  act(() => result.current.actions.handleNextQuestion());
  expect(result.current.data.canComplete).toBe(true);
  act(() => result.current.actions.handleReviewQuiz());
  expect(result.current.data).toMatchObject({ selected: 1, revealedCorrectAnswer: 1, correctCount: 1, isReviewing: true });
  expect(api.submitAnswer).toHaveBeenCalledTimes(1);
});
