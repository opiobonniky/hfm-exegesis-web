
import type { LandingShellProps } from "../../types";
import { LandingContentWrapper } from "../LandingContentWrapper";
import "../../theme/mobileLanding.css";

export function LandingShell({ children }: LandingShellProps) {
  return (
    <div className="public-landing w-full bg-background text-foreground overflow-x-hidden">
      <LandingContentWrapper>{children}</LandingContentWrapper>
    </div>
  );
}
