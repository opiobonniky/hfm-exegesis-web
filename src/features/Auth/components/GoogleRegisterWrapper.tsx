import type { ReactNode } from "react";
import { AuthPageLayout } from "./AuthPageLayout";

export function GoogleRegisterWrapper({ isRtl, children, language }: {
  isRtl: boolean;
  children: ReactNode;
  language?: ReactNode;
}) {
  return <AuthPageLayout isRtl={isRtl} eyebrow="Your account" title="Complete your Google account"
    description="Your Google identity is verified. Add your profile and secure your account."
    backToLogin={false} wave={{ tools: language }}>
    <div className="space-y-6">{children}</div>
  </AuthPageLayout>;
}
