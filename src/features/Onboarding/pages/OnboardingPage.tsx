import { BookOpen, Loader2, ScanLine } from "lucide-react";
import logoImage from "@/assets/logos/exegesis_bg_rm.webp";
import { useLanguage } from "@/components/languages/languageProvider";
import { tt } from "@/components/languages/hardcodedTranslate";
import { APP_NAME } from "@/lib/branding";
import { useOnboarding } from "../hooks/useOnboarding";
import { AccountSteps } from "../components/AccountSteps";
import { LabSetupSteps } from "../components/LabSetupSteps";
import { ReaderJourney } from "../components/ReaderJourney";
import { ACCOUNT_STEP_LABELS, ONBOARDING_SCREENS } from "../types";
import "./onboarding.css";

// Keep the step copy aligned with app/src/component/language-translation/screenLocales/onboarding/en.json.
const accountCopy = {
  details: ["Make space to understand Scripture.", "Begin a thoughtful study rhythm with the passage, its context, and your response kept together."],
  photo: ["Add a profile picture", "Add a picture if you like. You can skip this and add one later."],
  password: ["Set your password", "Set a password and enter it again to confirm."],
  verify: ["Verify your email", "Enter the six-digit code sent to {email}."],
} as const;

const labCopy = {
  method: ["THE FIVE-STAGE METHOD", "One passage. Five ways to pay attention.", "Every study keeps the same biblical passage in view. Deeper guidance is available inside the study when you want it."],
  pathway: ["CHOOSE A PATHWAY", "How would you like to begin?", "Only studies that are ready end to end can be selected."],
  study: ["SELECT YOUR STUDY", "Choose a real place to begin.", "Your first study opens directly in the Lab at the passage shown here."],
  rhythm: ["SET A SUSTAINABLE RHYTHM", "Choose a rhythm you can keep.", "A missed day never erases your place. You can return to the same study and continue."],
} as const;

export default function OnboardingPage() {
  const model = useOnboarding();
  const { data: p, actions: a } = model;
  const { isRtl } = useLanguage();

  if (!p.ready) {
    return (
      <div role="status" className="flex min-h-dvh items-center justify-center gap-3 bg-background">
        <Loader2 className="size-6 animate-spin text-primary" aria-hidden="true" />
        {tt("Restoring your setup…")}
      </div>
    );
  }

  const screen = p.state.currentScreen;
  if (screen === "method" && p.isSignedIn && p.readerId) return <ReaderJourney key={p.readerId} model={model} />;
  const isAccount = screen === "join";
  const accountStep = p.state.registrationStep || "details";
  const step = isAccount
    ? p.accountSteps.indexOf(accountStep)
    : ONBOARDING_SCREENS.indexOf(screen) - 1;
  const total = isAccount ? p.accountSteps.length : p.labScreens.length;
  const stepLabel = tt(isAccount ? "Account · Step {current} of {total}" : "Lab setup · Step {current} of {total}")
    .replace("{current}", String(step + 1))
    .replace("{total}", String(total));
  const [eyebrow, title, description] = isAccount
    ? ["WELCOME TO {appName}", ...accountCopy[accountStep]]
    : labCopy[screen];
  const Mark = isAccount ? ScanLine : BookOpen;

  return (
    <div className="onboarding-shell min-h-dvh lg:grid lg:grid-cols-[minmax(18rem,34%)_minmax(0,1fr)]" data-phase={isAccount ? "account" : "lab"} dir={isRtl ? "rtl" : "ltr"}>
      <aside className="onboarding-rail relative isolate overflow-hidden px-5 py-4 text-white lg:sticky lg:top-0 lg:flex lg:h-dvh lg:flex-col lg:justify-between lg:px-10 lg:py-9">
        <a href="/" className="relative inline-flex items-center gap-3 text-sm font-extrabold tracking-[0.18em]">
          <img src={logoImage} alt="" className="size-9 bg-white p-1 object-contain" />
          {APP_NAME.toUpperCase()}
        </a>
        <div aria-hidden="true" className="onboarding-art pointer-events-none absolute inset-0 -z-10">
          <div className="onboarding-art-block" />
          <div className="onboarding-art-stripe" />
        </div>
        <div aria-hidden="true" className="relative hidden items-end justify-between gap-4 lg:flex">
          <Mark className="size-12" strokeWidth={1.3} />
          <span className="text-7xl font-black leading-none tabular-nums">{String(step + 1).padStart(2, "0")}</span>
        </div>
      </aside>

      <main className="min-w-0">
        <div className="mx-auto flex w-full max-w-3xl flex-col justify-center px-4 py-6 sm:px-8 sm:py-12 lg:min-h-dvh">
          <div className="onboarding-content relative py-4 sm:py-6">
            <header className="mb-7">
              <div className="mb-6 flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
                <p className="text-xs font-bold tabular-nums">{stepLabel}</p>
                {!isAccount && p.isSignedIn && (
                  <button type="button" disabled={p.busy} onClick={() => void a.deferLabSetup()}
                    className="min-h-11 text-sm font-semibold text-primary hover:underline">
                    {tt("Skip for now")}
                  </button>
                )}
                {isAccount && (
                  <span className="text-[11px] text-muted-foreground">
                    {tt(ACCOUNT_STEP_LABELS[accountStep])}
                  </span>
                )}
              </div>
              <p className="mb-2 text-[11px] font-extrabold tracking-[0.16em] text-primary">{tt(eyebrow).replace("{appName}", APP_NAME.toUpperCase())}</p>
              <h1 className="max-w-xl text-3xl font-black leading-tight tracking-tight sm:text-4xl">{tt(title)}</h1>
              <p className="mt-3 break-words text-sm leading-6 text-muted-foreground">{tt(description).replace("{email}", () => p.state.email)}</p>
              {isAccount && p.isPlanInvitation && (
                <p className="mt-3 rounded-xl bg-primary/10 p-3 text-sm text-foreground">
                  {tt("Use the email that received your plan invitation. After verifying it, you can review and accept the invitation.")}
                </p>
              )}
              <ol
                aria-label={tt("Your progress")}
                className="mt-5 grid gap-1.5"
                style={{ gridTemplateColumns: `repeat(${total}, minmax(0, 1fr))` }}
              >
                {Array.from({ length: total }).map((_, index) => (
                  <li key={index} aria-current={index === step ? "step" : undefined}>
                    <div className={`h-1.5 ${index <= step ? "bg-primary" : "bg-muted"}`} />
                  </li>
                ))}
              </ol>
            </header>

            {isAccount ? <AccountSteps model={model} /> : <LabSetupSteps model={model} />}

          </div>

          {isAccount && (
            <p className="mt-6 text-center text-xs text-muted-foreground">
              {tt("Already have an account?")}{" "}
              <button type="button" onClick={a.signIn} className="font-semibold text-primary">
                {tt("Sign in")}
              </button>
            </p>
          )}
        </div>
      </main>
    </div>
  );
}
