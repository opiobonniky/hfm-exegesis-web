import {
  getCurrentSession,
  getSession,
  getSessionHistory,
  type ExegesisSession,
} from "@/services/exegesisApi";
import type { LabSession } from "../types";

const toLabSession = (session: ExegesisSession): LabSession => ({
  id: session.id,
  bookName: session.bookName,
  chapter: session.chapter,
  verseStart: session.verseStart ?? 0,
  verseEnd: session.verseEnd ?? session.verseStart ?? 0,
  passageRef: session.passageRef,
  currentStage: session.currentStage,
  completed: session.completed,
  createdAt: session.createdOn,
  updatedAt: session.updatedOn,
  createdOn: session.createdOn,
  updatedOn: session.updatedOn,
});

const getLabSession = async (sessionId: string) => {
  const session = await getSession(sessionId);
  if (!session) throw new Error("Failed to load session");
  return toLabSession(session);
};

const getActiveSession = async () => {
  const session = await getCurrentSession();
  return session ? toLabSession(session) : null;
};

const getSessions = async (page: number, pageSize: number) => {
  const history = await getSessionHistory(page, pageSize);
  if (!history) throw new Error("Failed to load sessions");
  return {
    content: history.data.map(toLabSession),
    total: history.total,
    hasNext: history.hasNext,
  };
};

export const useLabSession = () => ({ getLabSession, getActiveSession, getSessions });
