import { sendPostRequest } from "./api";

// ── Types ──

export interface ExegesisSession {
  id: string;
  userId: string;
  passageRef: string;
  bookName: string;
  chapter: number;
  verseStart: number | null;
  verseEnd: number | null;
  currentStage: string;
  completed: boolean;
  lookNotes: string | null;
  listenDuration: number | null;
  listenElapsed: number | null;
  listenRepeats: number | null;
  listenRepeatCount: number | null;
  listenCompleted: boolean | null;
  learnNotes: string | null;
  abideReflection: string | null;
  abidePrayer: string | null;
  abideApplication: string | null;
  abideTags: string | null;
  strongsWords: string | null;
  strongsIds: string | null;
  isPublic: boolean | null;
  journalEntryId: string | null;
  challengeText?: string | null;
  resultsText?: string | null;
  createdOn: string;
  updatedOn: string;
}

export interface ExegesisHistory {
  data: ExegesisSession[];
  total: number;
  hasNext: boolean;
}

export interface LabSetupStatus {
  userId: string;
  firstSessionId: string | null;
  readingPath?: "read" | "plan";
}

export interface CatalogPassage {
  bookName: string;
  chapter: number;
  verseStart: number;
  verseEnd: number;
  title?: string;
  assignedReading?: string;
  [key: string]: unknown;
}

export interface CatalogStudy {
  id?: string;
  labStudyId?: string;
  pathway?: string;
  title: string;
  purpose?: string;
  scope?: string;
  sessions?: CatalogPassage[];
  firstPassage?: CatalogPassage;
  completedPositions?: number[];
  inProgressPositions?: number[];
}

// ── API Functions ──

export const startSession = async (params: {
  bookName: string;
  chapter: number;
  verseStart?: number;
  verseEnd?: number;
  createNew?: boolean;
  expectedUserId?: string;
  labStudyId?: string;
  labStudyPosition?: number;
}): Promise<ExegesisSession | null> => {
  const res = await sendPostRequest<ExegesisSession>("exegesis", "start", params);
  if (res.returnCode === 200 && res.returnData) {
    return res.returnData;
  }
  return null;
};

export const getLabCatalog = async (): Promise<CatalogStudy[]> => {
  const res = await sendPostRequest<CatalogStudy[]>("exegesis", "catalog", {});
  return res.returnCode === 200 && Array.isArray(res.returnData)
    ? res.returnData
    : [];
};

export const getLabSetupStatus = async (
  expectedUserId: string,
  authorizationToken?: string,
): Promise<LabSetupStatus | null> => {
  const res = await sendPostRequest<LabSetupStatus>(
    "exegesis",
    "setup-status",
    { expectedUserId },
    {
      includeLanguage: false,
      timeout: 4000,
      ...(authorizationToken ? { authorizationToken } : {}),
    },
  );
  return res.returnCode === 200 && res.returnData?.userId === expectedUserId
    ? res.returnData
    : null;
};

export const getCurrentSession = async (): Promise<ExegesisSession | null> => {
  const res = await sendPostRequest<ExegesisSession>("exegesis", "current", {});
  if (res.returnCode === 200 && res.returnData) {
    return res.returnData;
  }
  return null;
};

export const getSessionHistory = async (
  page = 0,
  pageSize = 20,
): Promise<ExegesisHistory | null> => {
  const res = await sendPostRequest<ExegesisHistory>("exegesis", "history", {
    page,
    pageSize,
  });
  if (res.returnCode === 200 && res.returnData) {
    return res.returnData;
  }
  return null;
};

export const getSession = async (
  sessionId: string,
): Promise<ExegesisSession | null> => {
  const res = await sendPostRequest<ExegesisSession>(
    "exegesis",
    sessionId,
    {},
  );
  if (res.returnCode === 200 && res.returnData) {
    return res.returnData;
  }
  return null;
};

export const saveStageProgress = async (
  sessionId: string,
  stage: string,
  data: Record<string, any>,
): Promise<boolean> => {
  const res = await sendPostRequest(
    "exegesis",
    `${sessionId}/${stage}`,
    data,
  );
  return res.returnCode === 200;
};

export const saveProgress = async (
  sessionId: string,
  data: Record<string, any>,
): Promise<boolean> => {
  const res = await sendPostRequest(
    "exegesis",
    `${sessionId}/progress`,
    data,
  );
  return res.returnCode === 200;
};

export const abandonSession = async (
  sessionId: string,
): Promise<boolean> => {
  const res = await sendPostRequest(
    "exegesis",
    `${sessionId}/abandon`,
    {},
  );
  return res.returnCode === 200;
};
