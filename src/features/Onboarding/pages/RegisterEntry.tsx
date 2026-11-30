import { Navigate } from "react-router-dom";

/** The public Register link starts the resumable onboarding flow from step 1. */
export default function RegisterEntry() {
  return <Navigate to="/onboarding" replace />;
}
