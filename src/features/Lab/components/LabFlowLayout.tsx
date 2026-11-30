import type { ReactNode } from "react";

interface LabFlowLayoutProps {
  children: ReactNode;
  isRtl: boolean;
}

export function LabFlowLayout({ children, isRtl }: LabFlowLayoutProps) {
  return (
    <div dir={isRtl ? "rtl" : "ltr"} className="min-h-screen flex flex-col bg-background">
      {children}
    </div>
  );
}
