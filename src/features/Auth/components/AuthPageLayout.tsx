import type { ReactNode } from "react";
import { tt } from "@/components/languages/hardcodedTranslate";
import { AppAuthScreen } from "./AppAuthScreen";

export function AuthFormSurface({ children, appStyle: _appStyle }: { children: ReactNode; appStyle?: boolean }) {
  return <div className="w-full">{children}</div>;
}

export function AuthProgress({ steps, current }: { steps: string[]; current: number }) {
  return <ol aria-label={tt("Your progress")} className="mb-5 grid gap-2" style={{ gridTemplateColumns: `repeat(${steps.length}, minmax(0, 1fr))` }}>
    {steps.map((label, i) => <li key={label} aria-current={current === i + 1 ? "step" : undefined} className="min-w-0 space-y-2">
      <div className="app-auth-progress-track"><i className={current > i ? "app-on" : ""} /></div>
      <span className={`block text-[11px] leading-4 sm:text-xs ${current === i + 1 ? "font-semibold text-primary" : "text-muted-foreground"}`}>{tt(label)}</span>
    </li>)}
  </ol>;
}

export function AuthPageLayout({ children, title, description, eyebrow = "Your account", isRtl = false, backToLogin = true, asideTitle: _asideTitle, asideDescription: _asideDescription, wave, language }: {
  children: ReactNode; title?: string; description?: string; eyebrow?: string; isRtl?: boolean; backToLogin?: boolean; asideTitle?: string; asideDescription?: string;
  wave?: { tools?: ReactNode; onBack?: () => void };
  language?: { currentLang: string; langLoading: boolean; onLanguageChange: (lang: any) => void; labels: { primary?: string; european?: string; indian?: string; other?: string } };
}) {
  return <AppAuthScreen isRtl={isRtl} language={wave?.tools ? undefined : language} eyebrow={tt(eyebrow)} title={title} subtitle={description}
    backTo={wave?.onBack ? undefined : backToLogin ? { to: "/login", label: "Back to sign in" } : undefined}
    onBack={wave?.onBack}>
    {wave?.tools && <div className="mb-4 flex justify-end">{wave.tools}</div>}
    {children}
  </AppAuthScreen>;
}
