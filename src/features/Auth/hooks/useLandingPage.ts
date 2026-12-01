import { useCallback, useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { fetchLandingData } from "@/features/Auth/services/landingService";
import { LANDING_FEATURED_PLANS } from "../constants/landing";
import { mapLandingPlans, scrollToSectionId } from "../utils";
import type { LandingPlanItem } from "../types";

export function useLandingPage() {
  const { hash } = useLocation();
  // The curated cards render immediately and are replaced once the backend
  // responds, so a slow or failing request never empties the section.
  const [plans, setPlans] = useState<LandingPlanItem[]>(LANDING_FEATURED_PLANS);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const payload = await fetchLandingData(3);
      if (cancelled) return;
      const mapped = mapLandingPlans(payload?.readingPlans);
      if (mapped) setPlans(mapped);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (hash) scrollToSectionId(hash.slice(1));
    else window.scrollTo(0, 0);
  }, [hash]);

  const handleExploreFeatures = useCallback(() => {
    scrollToSectionId("features");
  }, []);

  const handleExploreStudyTools = useCallback(() => {
    scrollToSectionId("approach");
  }, []);

  return {
    data: {
      plans,
    },
    actions: {
      handleExploreFeatures,
      handleExploreStudyTools,
    },
  };
}
