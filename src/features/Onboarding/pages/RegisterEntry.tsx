import { Navigate, useSearchParams } from "react-router-dom";
import { readPlanInvite } from "@/features/Subscription/utils/planInviteLinks";

/** The public Register link starts the resumable onboarding flow from step 1. */
export default function RegisterEntry() {
  const [search] = useSearchParams();
  const invite = readPlanInvite(search);
  return <Navigate to={invite ? `/onboarding?${new URLSearchParams({ invite, new: "1" })}` : "/onboarding?new=1"} replace />;
}
