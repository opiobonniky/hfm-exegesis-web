import { useLanguage } from "@/components/languages/languageProvider";
import { useSearchParams } from "react-router-dom";
import { PlansHero } from "../components/PlansHero";
import { PlansTierStrip } from "../components/PlansTierStrip";
import { readPlanInvite } from "../utils/planInviteLinks";

export default function SowerPage() {
  const { tt, isRtl } = useLanguage();
  const [search] = useSearchParams();
  const fromInvitation = !!readPlanInvite(search);

  return (
    <div className="min-w-0" dir={isRtl ? "rtl" : "ltr"}>
      <PlansHero
        compact
        eyebrow={tt(fromInvitation ? "PLAN INVITATION" : "MY PLAN")}
        title={tt(fromInvitation ? "Join your shared plan" : "Your study plan")}
        body={tt(fromInvitation
          ? "Accept your invitation to study together, or compare study plans."
          : "Manage your seats and invitations, see your billing interval, or compare study plans.")}
      />
      <PlansTierStrip compact />
    </div>
  );
}
