import { tt } from "@/components/languages/hardcodedTranslate";
import { routes } from "@/components/Routes/routes";
import { BIBLE_DOWNLOADS_DESCRIPTION, BIBLE_DOWNLOADS_TITLE } from "./bibleDownloads";
// ─── Admin Dashboard Constants ────────────────────────────────────────────────

export interface AdminTool {
  title: string;
  description: string;
  icon: string;
  path: string;
  color: string;
}

export const ADMIN_TOOLS: AdminTool[] = [
  {
    title: tt(BIBLE_DOWNLOADS_TITLE),
    description: tt(BIBLE_DOWNLOADS_DESCRIPTION),
    icon: "Download",
    path: routes.adminBibleDownloads.path,
    color: "bg-primary/10 text-primary",
  },
  {
    title: tt("Daily Content"),
    description: tt("Manage daily verses, devotions, and exegesis"),
    icon: "CalendarDays",
    path: routes.adminDailyContent.path,
    color: "bg-emerald-500/10 text-emerald-600 dark:bg-emerald-500/15",
  },
  {
    title: tt("Subscriptions"),
    description: tt("Manage subscription tiers and subscribers"),
    icon: "CreditCard",
    path: routes.adminSubscriptions.path,
    color: "bg-rose-500/10 text-rose-600 dark:bg-rose-500/15",
  },
  {
    title: tt("Book Prologues"),
    description: tt("Manage book introductions and overviews"),
    icon: "ScrollText",
    path: routes.adminBookPrologues.path,
    color: "bg-sky-500/10 text-sky-600 dark:bg-sky-500/15",
  },
  {
    title: tt("Verse Explanations"),
    description: tt("Manage verse explanations and study notes"),
    icon: "Lightbulb",
    path: routes.adminVerseExplanations.path,
    color: "bg-primary/10 text-primary",
  },
  {
    title: tt("Study Tools"),
    description: tt("Manage Strong’s word studies and study tools"),
    icon: "BookOpen",
    path: routes.adminStudyTools.path,
    color: "bg-primary/10 text-primary",
  },
  {
    title: tt("Reading Plans"),
    description: tt("Create and manage reading plans"),
    icon: "CalendarDays",
    path: routes.readingPlans.path,
    color: "bg-amber-500/10 text-amber-700 dark:text-amber-300",
  },
];

export const ADMIN_QUICK_ACTIONS = [
  {
    label: tt("Add Daily Verse"),
    description: tt("Schedule a new verse"),
    icon: "Sun",
    path: routes.addDailyVerse.path,
    color: "text-amber-700 dark:text-amber-400",
  },
  {
    label: tt("Add Devotion"),
    description: tt("Create a new devotion"),
    icon: "BookOpen",
    path: routes.addDailyDevotion.path,
    color: "text-emerald-700 dark:text-emerald-400",
  },
  {
    label: tt("Create Reading Plan"),
    description: tt("Build a new plan"),
    icon: "BookText",
    path: routes.addReadingPlan.path,
    color: "text-sky-700 dark:text-sky-400",
  },
  {
    label: tt("Add Explanation"),
    description: tt("Write verse explanation"),
    icon: "BookMarked",
    path: routes.addVerseExplanation.path,
    color: "text-violet-700 dark:text-violet-400",
  },
  {
    label: tt("User Management"),
    description: tt("Manage user accounts"),
    icon: "Users",
    path: routes.adminUsers.path,
    color: "text-blue-700 dark:text-blue-400",
  },
  {
    label: tt("Journal Moderation"),
    description: tt("Review journal entries"),
    icon: "Flag",
    path: routes.adminJournalModeration.path,
    color: "text-rose-700 dark:text-rose-400",
  },
] as const;
