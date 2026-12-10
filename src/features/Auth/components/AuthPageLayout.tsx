import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import logoImage from "@/assets/logos/exegesis_bg_rm.webp";
import { RegisterBrandedPanel } from "./RegisterBrandedPanel";
import { tt } from "@/components/languages/hardcodedTranslate";
import { APP_NAME } from "@/lib/branding";
import { cn } from "@/lib/utils";
import { AuthWaveHeader } from "./AuthWaveHeader";

export function AuthFormSurface({ children, appStyle }: { children: ReactNode; appStyle?: boolean }) {
  return <div className={cn("relative w-full", appStyle
    ? "xl:overflow-hidden xl:rounded-3xl xl:border xl:border-border/70 xl:bg-card xl:p-8 xl:shadow-xl"
    : "overflow-hidden rounded-3xl border border-border/70 bg-card p-6 shadow-xl shadow-foreground/[0.04] sm:p-9")}>
    <div aria-hidden="true" className={cn("absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-primary/20 via-primary to-primary/20", appStyle && "hidden xl:block")} />
    {children}
  </div>;
}

export function AuthProgress({ steps, current }: { steps: string[]; current: number }) {
  return <ol aria-label={tt("Your progress")} className="mb-4 grid gap-2 sm:mb-5" style={{ gridTemplateColumns: `repeat(${steps.length}, minmax(0, 1fr))` }}>
    {steps.map((label, i) => <li key={label} aria-current={current === i + 1 ? "step" : undefined} className="min-w-0 space-y-2">
      <div className={`h-1 rounded-full ${current > i ? "bg-primary" : "bg-muted"}`} />
      <span className={`block text-[11px] leading-4 sm:text-xs ${current === i + 1 ? "font-semibold text-primary" : "text-muted-foreground"}`}>{tt(label)}</span>
    </li>)}
  </ol>;
}

export function AuthPageLayout({ children, title, description, eyebrow = "Your account", isRtl = false, backToLogin = true, asideTitle = "A little space for a deeper faith.", asideDescription = "Read with purpose. Reflect on what matters. Carry the Word into your everyday life.", wave }: {
  children: ReactNode; title?: string; description?: string; eyebrow?: string; isRtl?: boolean; backToLogin?: boolean; asideTitle?: string; asideDescription?: string;
  wave?: { tools?: ReactNode; onBack?: () => void };
}) {
  return <div className={cn("flex min-h-dvh bg-background", wave ? "flex-col xl:flex-row" : "lg:h-dvh lg:overflow-hidden")} dir={isRtl ? "rtl" : "ltr"}>
    <RegisterBrandedPanel logoSrc={logoImage} title={tt(asideTitle)} description={tt(asideDescription)} year={new Date().getFullYear()} wideOnly={!!wave} />
    <main className={cn("relative min-w-0 flex-1", wave ? "xl:flex xl:flex-col xl:justify-center" : "overflow-y-auto")}>
      {wave && <AuthWaveHeader recovery tools={wave.tools} back={wave.onBack ? { onClick: wave.onBack } : { to: "/login" }} />}
      <div aria-hidden="true" className={cn("pointer-events-none absolute inset-x-0 top-0 h-96 bg-gradient-to-b from-primary/[0.07] to-transparent", wave && "hidden xl:block")} />
      <div className={cn("relative mx-auto flex w-full flex-col", wave
        ? "max-w-md px-[clamp(1rem,5vw,1.75rem)] pb-6 pt-2 xl:max-w-xl xl:px-8 xl:py-8"
        : "min-h-dvh max-w-xl justify-center px-4 py-8 sm:px-8 sm:py-12")}>
        <div className={cn("mb-6 flex items-center justify-between gap-3", wave && "hidden xl:flex")}>
          <Link to="/" className="flex items-center gap-2 text-sm font-semibold tracking-wider"><img src={logoImage} alt="" className="size-9 shrink-0 object-contain" />{APP_NAME.toUpperCase()}</Link>
          {backToLogin && <Link to="/login" className="flex min-h-10 items-center gap-2 text-xs font-medium text-muted-foreground hover:text-primary"><ArrowLeft className="size-3.5 rtl:rotate-180" />{tt("Back to sign in")}</Link>}
        </div>
        <AuthFormSurface appStyle={!!wave}>
          {title && <header className={wave ? "mb-4 sm:mb-5" : "mb-7"}><p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-primary">{tt(eyebrow)}</p><h1 className="text-2xl font-bold tracking-tight sm:text-[1.75rem] xl:text-3xl">{title}</h1>{wave && <div aria-hidden="true" className="mt-2 h-1 w-9 rounded-full bg-primary xl:hidden" />}{description && <p className="mt-2 text-sm leading-6 text-muted-foreground">{description}</p>}</header>}
          {children}
        </AuthFormSurface>
        <p className={cn("mt-6 flex items-center justify-center gap-2 text-xs text-muted-foreground", wave && "hidden xl:flex")}><ShieldCheck className="size-3.5" />{tt("Your journey. Your account. Securely yours.")}</p>
      </div>
    </main>
  </div>;
}
