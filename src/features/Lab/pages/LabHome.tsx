import { useLabHome } from "../hooks";
import { Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { routes } from "@/components/Routes/routes";
import { tt } from "@/components/languages/hardcodedTranslate";
import { loadOnboardingState } from "@/features/Onboarding/services/onboardingService";
import { LabHomeTools } from "../components/LabHomeTools";
import {
  LabHistoryList,
  LabHomeEmpty,
  LabHomeFooter,
  LabHomeHeader,
  LabHomeHero,
  LabHomeLoading,
  LabHomeMethod,
  LabHomeOnboarding,
  LabHomeStats,
  LabHomeWorkspace,
  LabPageWrapper,
} from "../components";

export default function LabHomePage() {
  const {data, actions} = useLabHome();
  const { userInfo } = useAuth();
  const draft = loadOnboardingState(userInfo);
  const canResumeSetup = !!userInfo?.token && draft.labDeferredUntil != null && !draft.completed;

  if (data.loading) return <LabHomeLoading />;

  return (
    <LabPageWrapper>
      <LabHomeHeader />

      <LabHomeWorkspace>
        {canResumeSetup && (
          <div className="mx-auto max-w-2xl px-4 pt-4">
            <Link to={routes.onboarding.path} className="text-sm font-semibold text-primary underline">
              {tt("Resume Lab setup")}
            </Link>
          </div>
        )}
        <LabHomeHero
          activeSession={data.activeSession}
          onStartStudy={actions.openNewStudy}
          handleResumeStudy={actions.handleResumeStudy}
        />
        {data.history.length > 0 && (
          <LabHomeStats
            completedCount={data.completedCount}
            totalCount={data.history.length}
            inProgressCount={data.inProgressCount}
          />
        )}
        <div className="hidden sm:block"><LabHomeMethod /></div>
        {data.history.length > 0 && (
          <LabHistoryList
            history={data.history}
            handleResumeStudy={actions.handleResumeStudy}
            handleReviewStudy={actions.handleReviewStudy}
          />
        )}
        {!data.activeSession && data.history.length === 0 && <LabHomeEmpty />}
        <LabHomeTools />
        <LabHomeFooter historyCount={data.history.length} />
      </LabHomeWorkspace>

      {data.showOnboarding && !draft.accountStarted && !draft.completed && (
        <LabHomeOnboarding
          onDismiss={actions.dismissOnboarding}
          step={data.onboardingStep}
          onStepChange={actions.setOnboardingStep}
        />
      )}
    </LabPageWrapper>
  );
}
