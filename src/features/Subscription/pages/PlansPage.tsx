"use client";

import { useEffect } from "react";
import { NavBar, FooterSection } from "@/features/Auth/components/landing";
import { tt } from "@/components/languages/hardcodedTranslate";
import { PlansShell } from "../components/PlansShell";
import { PlansHero } from "../components/PlansHero";
import { PlansTierStrip } from "../components/PlansTierStrip";
import { useSearchParams } from "react-router-dom";
import { readPlanInvite } from "../utils/planInviteLinks";

export default function PlansPage() {
  const [search] = useSearchParams();
  const fromInvitation = !!readPlanInvite(search);
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <PlansShell>
      <NavBar />
      <PlansHero
        eyebrow={tt(fromInvitation ? "PLAN INVITATION" : "CHOOSE YOUR PLAN")}
        title={tt(fromInvitation ? "Join your shared plan" : "Compare Plans")}
        body={tt(fromInvitation
          ? "Study together with your own Exegesis account and private journal."
          : "Choose a Bible study plan for yourself, your family, or your group.")}
      />
      <PlansTierStrip />
      <FooterSection id="contact" />
    </PlansShell>
  );
}
