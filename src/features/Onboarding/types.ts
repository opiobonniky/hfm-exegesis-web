export const ONBOARDING_SCREENS = [
  "join",
  "method",
  "pathway",
  "study",
  "rhythm",
] as const;

export const ACCOUNT_STEPS = [
  "details",
  "photo",
  "password",
  "verify",
] as const;

export type OnboardingScreenName = (typeof ONBOARDING_SCREENS)[number];
export type AccountStep = (typeof ACCOUNT_STEPS)[number];
export type StudyPathway = "reading-plan" | "book-by-book" | "topical" | "survey";
export type StudyFrequency = "three-days" | "five-days" | "daily" | "own-schedule";
export type StudyDepth = "brief" | "standard" | "deeper";

export interface StudyPassage {
  bookName: string;
  chapter: number;
  verseStart: number;
  verseEnd: number;
  reference?: string;
}

export interface ReadyStudySession extends StudyPassage {
  title?: string;
  assignedReading?: string;
}

export interface ReadyStudy {
  id: string;
  labStudyId?: string;
  pathway: StudyPathway;
  title: string;
  purpose?: string;
  scope?: string;
  firstPassage: StudyPassage;
  sessions?: ReadyStudySession[];
  completedPositions?: number[];
  inProgressPositions?: number[];
  isFallback?: boolean;
}

export interface OnboardingState {
  version: 1;
  currentScreen: OnboardingScreenName;
  accountStarted: boolean;
  registrationStep: AccountStep | null;
  photoType: string | null;
  verificationOnly: boolean;
  name: string;
  email: string;
  termsAccepted: boolean;
  pathway: StudyPathway | null;
  studyId: string | null;
  customPassage: StudyPassage | null;
  frequency: StudyFrequency;
  depth: StudyDepth;
  remindersSkipped: boolean;
  reminderDays: number[] | null;
  reminderMinutes: number;
  labDeferredUntil: number | null;
  completed: boolean;
  firstSessionId: string | null;
  completedAt: string | null;
}

export const DEFAULT_REMINDER_MINUTES = 19 * 60;

export const REMINDER_DAYS_BY_FREQUENCY: Record<StudyFrequency, number[]> = {
  "three-days": [1, 3, 5],
  "five-days": [1, 2, 3, 4, 5],
  daily: [0, 1, 2, 3, 4, 5, 6],
  "own-schedule": [],
};

export const DEFAULT_ONBOARDING_STATE: OnboardingState = {
  version: 1,
  currentScreen: "join",
  accountStarted: false,
  registrationStep: null,
  photoType: null,
  verificationOnly: false,
  name: "",
  email: "",
  termsAccepted: false,
  pathway: null,
  studyId: null,
  customPassage: null,
  frequency: "three-days",
  depth: "standard",
  remindersSkipped: false,
  reminderDays: null,
  reminderMinutes: DEFAULT_REMINDER_MINUTES,
  labDeferredUntil: null,
  completed: false,
  firstSessionId: null,
  completedAt: null,
};

export const ACCOUNT_STEP_LABELS: Record<AccountStep, string> = {
  details: "Your account",
  photo: "Profile picture",
  password: "Set password",
  verify: "Verify email",
};

export const PATHWAY_LABELS: Record<StudyPathway, { title: string; description: string }> = {
  "reading-plan": {
    title: "Reading Plan",
    description: "Follow scheduled readings with a selected passage for deeper study.",
  },
  "book-by-book": {
    title: "Book by Book",
    description: "Work through a biblical book in its own context.",
  },
  topical: {
    title: "Topical Study",
    description: "Trace a theme across related passages.",
  },
  survey: {
    title: "Bible Survey",
    description: "See how books and sections fit into the whole Bible.",
  },
};

export const FREQUENCY_LABELS: Record<StudyFrequency, string> = {
  "three-days": "Three days each week",
  "five-days": "Five days each week",
  daily: "Daily",
  "own-schedule": "My own schedule",
};

export const DEPTH_LABELS: Record<StudyDepth, string> = {
  brief: "Brief",
  standard: "Standard",
  deeper: "Deeper",
};

export const WEEKDAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
