import { useLanguage } from "@/components/languages/languageProvider";
import { PlansHero } from "../components/PlansHero";
import { PlansTierStrip } from "../components/PlansTierStrip";

export default function SowerPage() {
  const { tt, isRtl } = useLanguage();

  return (
    <div className="min-w-0" dir={isRtl ? "rtl" : "ltr"}>
      <PlansHero
        compact
        eyebrow={tt("MY PLAN")}
        title={tt("Your study plan")}
        body={tt("Manage your seats and invitations, or compare study plans.")}
      />
      <PlansTierStrip compact />
    </div>
  );
}
