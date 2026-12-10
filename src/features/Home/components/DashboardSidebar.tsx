import { ContinueReadingCard } from "./ContinueReadingCard";
import { DailyExegesisCard } from "./DailyExegesisCard";
import { DailyDevotionCard } from "./DailyDevotionCard";
import { LatestJournalCard } from "./LatestJournalCard";
import QuickAccessIcons from "./QuickAccessIcons";
import RecentActivityList from "./RecentActivityList";
import { routes } from "@/components/Routes/routes";
import type { UserDashboardPageModel } from "../hooks/useUserDashboard";

interface Props {
  model: UserDashboardPageModel;
}

export function DashboardSidebar({ model }: Props) {
  return (
    <div className="grid min-w-0 content-start gap-4 [@container(min-width:38rem)]:grid-cols-2 [@container(min-width:55rem)]:grid-cols-1 [@container(min-width:55rem)]:gap-5">
      <ContinueReadingCard model={model} />
      <QuickAccessIcons navigate={model.navigate} />
      <RecentActivityList
        activities={model.recentActivity}
        navigate={model.navigate}
        onSeeAll={() => model.navigate(routes.highlights.path)}
      />
      <DailyExegesisCard model={model} />
      <DailyDevotionCard model={model} />
      <LatestJournalCard model={model} />
    </div>
  );
}
