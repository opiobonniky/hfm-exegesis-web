import { AuthLanguagePicker } from "./AuthLanguagePicker";

/** Keeps language selection available without coupling the shared layout to providers in tests. */
export function GoogleRegisterLanguage({ context }: { context: Partial<{ lang: string; isLoading: boolean; setLanguage: (lang: any) => void; t: any }> }) {
  if (!context.lang || !context.setLanguage) return null;
  return <AuthLanguagePicker currentLang={context.lang} langLoading={!!context.isLoading}
    onLanguageChange={context.setLanguage} labels={context.t?.languageGroups ?? {}} compact />;
}
