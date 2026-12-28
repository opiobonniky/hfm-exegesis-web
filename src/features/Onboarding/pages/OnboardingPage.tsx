import { useLanguage } from "@/components/languages/languageProvider";
import { tt } from "@/components/languages/hardcodedTranslate";
import { AppAuthScreen } from "@/features/Auth/components/AppAuthScreen";
import { useOnboarding } from "../hooks/useOnboarding";
import { AccountSteps } from "../components/AccountSteps";
import { LabSetupSteps } from "../components/LabSetupSteps";
import { ReaderJourney } from "../components/ReaderJourney";
import { ACCOUNT_STEP_LABELS, ONBOARDING_SCREENS } from "../types";
import "./onboarding.css";

const accountCopy = {
  details: ["Your account", "Create an account", "Begin your journey in the Word."],
  photo: ["Your account", "Upload profile picture", "Optional · You can add this later."],
  password: ["Your account", "Set your password", "Set a password and enter it again to confirm."],
  verify: ["Your account", "Verify your email", "Enter the six-digit code sent to {email}."],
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
  const languageContext = useLanguage() as Partial<ReturnType<typeof useLanguage>>;
  const isRtl = !!languageContext.isRtl;
  const language = languageContext.lang && languageContext.setLanguage ? {
    currentLang: languageContext.lang, langLoading: !!languageContext.isLoading,
    onLanguageChange: languageContext.setLanguage,
    labels: languageContext.t?.languageGroups ?? {},
  } : undefined;

  if (!p.ready) {
    return <AppAuthScreen isRtl={isRtl} compactHeader>
      <div role="status" className="app-auth-heading"><h1>{tt("Restoring your setup…")}</h1></div>
    </AppAuthScreen>;
  }

  const screen = p.state.currentScreen;
  if (screen === "method" && p.isSignedIn && p.readerId) return <ReaderJourney key={p.readerId} model={model} />;
  const isAccount = screen === "join";
  const accountStep = p.state.registrationStep || "details";
  const step = isAccount ? p.accountSteps.indexOf(accountStep) : ONBOARDING_SCREENS.indexOf(screen) - 1;
  const total = isAccount ? p.accountSteps.length : p.labScreens.length;
  const copy = isAccount ? accountCopy[accountStep] : labCopy[screen as keyof typeof labCopy];
  const [eyebrow, title, description] = copy ?? accountCopy.details;
  const progressLabel = isAccount
    ? tt("Account · Step {current} of {total}").replace("{current}", String(step + 1)).replace("{total}", String(total))
    : tt("Lab setup · Step {current} of {total}").replace("{current}", String(step + 1)).replace("{total}", String(total));

  return <AppAuthScreen isRtl={isRtl} language={language} wide compactHeader>
    {!isAccount && <>
      <div className="app-header-row">
        <span className="app-auth-progress-label" data-testid="onboarding-step-label">{progressLabel}</span>
        {p.isSignedIn && <button type="button" disabled={p.busy} onClick={() => void a.deferLabSetup()} className="app-text-link">{tt("Skip for now")}</button>}
      </div>
      <div className="app-auth-progress app-auth-progress-track" role="progressbar" aria-label={tt("Your progress")} aria-valuemin={1} aria-valuemax={total} aria-valuenow={step + 1}>
        {Array.from({ length: total }).map((_, i) => <i key={i} className={i <= step ? "app-on" : ""} />)}
      </div>
    </>}
    <div className="app-auth-heading">
      <p className="app-auth-eyebrow">{tt(eyebrow)}</p>
      <h1>{tt(title)}</h1>
      <p className="app-auth-subtitle">{tt(description).replace("{email}", () => p.state.email)}</p>
      {isAccount && p.isPlanInvitation && <p className="mt-3 rounded-xl border border-[var(--app-border)] bg-[var(--app-surface)] p-3 text-sm">
        {tt("Use the email that received your plan invitation. After verifying it, you can review and accept the invitation.")}</p>}
    </div>
    {isAccount ? <AccountSteps model={model} /> : <LabSetupSteps model={model} />}
    {isAccount && <p className="app-bottom-link">{tt("Already have an account?")}{" "}
      <button type="button" onClick={a.signIn} className="app-text-link">{tt("Sign in")}</button></p>}
  </AppAuthScreen>;
}
