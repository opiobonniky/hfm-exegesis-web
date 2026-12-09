import { useLanguage } from "@/components/languages/languageProvider";
import { PlansHero } from "../components/PlansHero";
import { PlansTierStrip } from "../components/PlansTierStrip";

export default function SowerPage() {
  const { tt, isRtl } = useLanguage();

  return (
    <div dir={isRtl ? "rtl" : "ltr"}>
      <PlansHero
        eyebrow={tt("MY PLAN")}
        title={tt("Compare Plans")}
        body={tt("Choose a Bible study plan for yourself, your family, or your group.")}
      />
      <PlansTierStrip />
    </div>
  );
}
