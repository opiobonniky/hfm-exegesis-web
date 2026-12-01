import type { LAB_STUDY_PATHWAYS, LAB_STUDY_STATUSES } from "../constants/labStudies";

export type LabStudyPathway = keyof typeof LAB_STUDY_PATHWAYS;
export type LabStudyStatus = keyof typeof LAB_STUDY_STATUSES;

export interface LabStudyPassage {
  bookName: string;
  chapter: number;
  verseStart: number;
  verseEnd: number;
  reference: string;
  assignedReading?: string;
}

export interface LabReadingPlanOption {
  planId: string;
  title: string;
}

export interface LabReadingPlan extends LabReadingPlanOption {
  description: string | null;
  isActive: boolean;
  totalDays: number;
  days: { dayNumber: number; chapters: { book: string; chapter: number }[] }[];
}

export interface LabStudyFields {
  pathway: LabStudyPathway;
  title: string;
  purpose: string;
  scope: string;
  readingPlanId: string | null;
  sessions: LabStudyPassage[];
}

export interface AdminLabStudy extends LabStudyFields {
  id: string;
  revision: number;
  status: LabStudyStatus;
  plan: LabReadingPlan | null;
}

export interface LabStudySummary {
  id: string;
  title: string;
  pathway: LabStudyPathway;
  status: LabStudyStatus;
  firstPassage: string | null;
  sessionCount: number;
}

export interface LabStudyResults {
  items: LabStudySummary[];
  total: number;
  pageSize: number;
}
