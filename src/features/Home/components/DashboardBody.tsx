import { StudySteps } from "@/features/Auth/components/landing/StudySteps";
import { LANDING_STUDY_STEPS } from "@/features/Auth/constants/landing";
import { StatCards } from "./StatCards";
import { DashboardMainContent } from "./DashboardMainContent";
import { DashboardSidebar } from "./DashboardSidebar";
import type { UserDashboardPageModel } from "../hooks/useUserDashboard";

interface Props {
  model: UserDashboardPageModel;
}

export function DashboardBody({ model }: Props) {
  return (
    <div className="mx-auto max-w-7xl space-y-5 px-[clamp(.75rem,3cqi,2rem)] py-5 [@container(min-width:48rem)]:space-y-7 [@container(min-width:48rem)]:py-7">
      <StatCards
        chaptersRead={model.stats.chaptersRead}
        highlights={model.stats.highlights}
        notes={model.stats.notes}
        journalEntries={model.stats.journalEntries}
        favorites={model.stats.favorites}
      />
      <div className="grid grid-cols-1 gap-5 [@container(min-width:55rem)]:grid-cols-[minmax(0,1fr)_minmax(16rem,21rem)] [@container(min-width:55rem)]:gap-7">
        <DashboardMainContent model={model} />
        <DashboardSidebar model={model} />
      </div>
      <StudySteps compact steps={LANDING_STUDY_STEPS}
        className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,9.5rem),1fr))] gap-2.5 [@container(min-width:48rem)]:gap-3" />
    </div>
  );
}
