"use client";

import { useEffect } from "react";
import { usePublicPlanTiers } from "../hooks/usePublicPlanTiers";
import { NavBar, FooterSection } from "@/features/Auth/components/landing";
import { tt } from "@/components/languages/hardcodedTranslate";
import { PlansShell } from "../components/PlansShell";
import { PlansHero } from "../components/PlansHero";
import { PlansTierStrip } from "../components/PlansTierStrip";
import { PlansFeatureMatrix } from "../components/PlansFeatureMatrix";
import { PlansCta } from "../components/PlansCta";
import { FEATURED_TIER_INDEX } from "../constants";

export default function PlansPage() {
  const plans = usePublicPlanTiers();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <PlansShell>
      <NavBar />
      <PlansHero
        eyebrow={tt("CHOOSE YOUR PLAN")}
        title={tt("Compare Plans")}
        body={tt(
          "Bible reading is always free. Compare the available plans to see which study tools fit the way you learn."
        )}
      />
      <PlansTierStrip
        eyebrow={tt("WHAT EACH PLAN INCLUDES")}
        title={tt("Start Free, Go Deeper When You Are Ready")}
        lead={tt(
          "Every plan includes the free Bible reader. Paid plans add study tools, journaling, and insights that grow your understanding."
        )}
        tierOverrides={plans.data.tierOverrides}
        plans={plans.data.plans}
      />
      <PlansFeatureMatrix
        eyebrow={tt("FEATURE BY FEATURE")}
        title={tt("Everything You Need to Grow in Scripture")}
        lead={tt("Free and paid tools, side by side, so you can choose with confidence.")}
        categories={plans.data.categories}
        tierNames={plans.data.tierNames}
        featuredTierIndex={FEATURED_TIER_INDEX}
      />
      <PlansCta
        title={tt("Start Reading Free")}
        body={tt(
          "Create a free account to begin reading Scripture today, then explore paid plans when you are ready for deeper study tools."
        )}
        primaryLabel={tt("Create Your Free Account")}
        primaryHref="/register"
        secondaryLabel={tt("Back to Home")}
        secondaryHref="/"
      />
      <FooterSection id="contact" />
    </PlansShell>
  );
}
