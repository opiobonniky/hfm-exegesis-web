import { ExploreGrid } from "./ExploreGrid";
import { StudyBanner } from "@/features/Lab/components/StudyBanner";
import ReadingPlansSection from "./ReadingPlansSection";
import { routes } from "@/components/Routes/routes";
import type { UserDashboardPageModel } from "../hooks/useUserDashboard";

interface Props {
  model: UserDashboardPageModel;
}

export function DashboardMainContent({ model }: Props) {
  return (
    <div className="min-w-0 space-y-5 [@container(min-width:48rem)]:space-y-7">
      <ExploreGrid />
      <StudyBanner home session={model.currentSession} />
      <ReadingPlansSection
        plans={model.readingPlans}
        onSeeAll={() => model.navigate(routes.userPlans.path)}
        onPressPlan={() => model.navigate(routes.userPlans.path)}
      />
    </div>
  );
}
