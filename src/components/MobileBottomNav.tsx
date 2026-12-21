import { useLocation, useNavigate } from "react-router-dom";
import {
  BookOpen,
  Home,
  NotebookTabs,
  NotebookText,
  Shield,
  User,
  Lightbulb,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { routes } from "./Routes/routes";
import { useLanguage } from "@/components/languages/languageProvider";
import { useSubscription } from "@/hooks/useSubscription";
import { tt } from '@/components/languages/hardcodedTranslate';
import { useAuth } from "@/contexts/AuthContext";

const LAST_BIBLE_KEY = "exegesis_last_bible";

function getBibleUrl(): string {
  try {
    const raw = localStorage.getItem(LAST_BIBLE_KEY);
    if (raw) {
      const { book, chapter } = JSON.parse(raw);
      if (book && chapter) {
        return `${routes.bibleReader.path}?book=${encodeURIComponent(book)}&chapter=${chapter}`;
      }
    }
  } catch {
    // Ignore malformed saved positions and open book selection instead.
  }
  return routes.bibleBookSelection.path;
}

interface NavTab {
  id: string;
  label: string;
  icon: typeof Home;
  path: string;
  activePaths: string[];
  minTier?: "free" | "legacy_sower" | "covenant_sower";
}

const NAV_TABS: NavTab[] = [
  {
    id: "home",
    label: tt("Home"),
    icon: Home,
    path: routes.landing.path,
    activePaths: [routes.landing.path],
  },
  {
    id: "bible",
    label: tt("Bible"),
    icon: BookOpen,
    path: routes.bibleBookSelection.path,
    activePaths: [
      routes.bibleBookSelection.path,
      routes.bibleChapterSelection.path,
      routes.bibleBookSelectionLegacyLibrary.path,
      routes.bibleBookSelectionLegacy.path,
      routes.bibleReader.path,
      routes.bookOverview.path,
    ],
  },
  {
    id: "tools",
    label: tt("Tools"),
    icon: NotebookTabs,
    path: routes.strongsDictionary.path,
    activePaths: [
      routes.strongsDictionary.path,
      routes.dictionary.path,
    ],
  },
  {
    id: "journal",
    label: tt("Journal"),
    icon: NotebookText,
    path: routes.journal.path,
    activePaths: [
      routes.journal.path,
      routes.newJournalEntry.path,
      routes.journalEntry.path,
      routes.journalDetail.path,
    ],
  },
];

const ADMIN_TABS: NavTab[] = [
  { id: "dashboard", label: tt("Dashboard"), icon: Shield, path: routes.adminDashboard.path, activePaths: [routes.adminDashboard.path] },
  { id: "bible", label: tt("Bible"), icon: BookOpen, path: routes.bibleReader.path, activePaths: [routes.bibleBookSelection.path, routes.bibleReader.path, routes.bookOverview.path] },
  { id: "users", label: tt("Users"), icon: User, path: routes.adminUsers.path, activePaths: [routes.adminUsers.path] },
  { id: "verse", label: tt("Verse"), icon: BookOpen, path: routes.adminDailyVerses.path, activePaths: [routes.adminDailyVerses.path] },
  { id: "devotion", label: tt("Devotion"), icon: Lightbulb, path: routes.dailyDevotions.path, activePaths: [routes.dailyDevotions.path] },
];

export default function MobileBottomNav() {
  const location = useLocation();
  const navigate = useNavigate();
  const { isRtl } = useLanguage();
  const { userInfo } = useAuth();
  const { hasAccess } = useSubscription();
  const tabs = userInfo?.userRole === 1 ? ADMIN_TABS : NAV_TABS;

  const isActive = (tab: NavTab) =>
    tab.activePaths.some((p) =>
      p === routes.landing.path
        ? location.pathname === p
        : location.pathname.startsWith(p),
    );

  const handleTabClick = (tab: NavTab) => {
    if (tab.id === "bible") {
      navigate(getBibleUrl());
      return;
    }
    if (tab.minTier && !hasAccess(tab.minTier)) {
      navigate(routes.sower.path);
      return;
    }
    navigate(tab.path);
  };

  return (
    <nav
      className="safe-area-inset-bottom fixed inset-x-0 bottom-0 z-50 block bg-card text-card-foreground pb-[env(safe-area-inset-bottom)] md:hidden"
      dir={isRtl ? "rtl" : "ltr"}
    >
      <div className="h-px bg-border/60" />

      <div className={cn("grid h-[63px] gap-1 px-2 py-1.5", tabs.length === 5 ? "grid-cols-5" : "grid-cols-4")}>
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = isActive(tab);

          return (
            <button
              key={tab.id}
              aria-current={active ? "page" : undefined}
              onClick={() => handleTabClick(tab)}
              className={cn(
                "relative flex min-w-0 flex-col items-center justify-center gap-1 rounded-xl transition-colors",
                active
                  ? "bg-primary/10 text-primary dark:text-sky-200"
                  : "text-slate-600 dark:text-slate-300 hover:bg-muted",
              )}
            >
              <Icon
                className={cn(
                  "w-5 h-5 transition-all duration-150",
                  active && "scale-110",
                )}
                strokeWidth={active ? 2.2 : 1.8}
              />

              <span className={cn("w-full truncate px-1 text-[11px] font-semibold leading-tight", tabs.length === 5 && "px-0 text-[9px]")}>
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
