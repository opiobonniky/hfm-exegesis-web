"use client";

import { useEffect } from "react";
import { NavBar, FooterSection } from "@/features/Auth/components/landing";
import { tt } from "@/components/languages/hardcodedTranslate";
import { PlansShell } from "../components/PlansShell";
import { PlansHero } from "../components/PlansHero";
import { PlansTierStrip } from "../components/PlansTierStrip";

export default function PlansPage() {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <PlansShell>
      <NavBar />
      <PlansHero
        eyebrow={tt("CHOOSE YOUR PLAN")}
        title={tt("Compare Plans")}
        body={tt("Choose a Bible study plan for yourself, your family, or your group.")}
      />
      <PlansTierStrip />
      <FooterSection id="contact" />
    </PlansShell>
  );
}
