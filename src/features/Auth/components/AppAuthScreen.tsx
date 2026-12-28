import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import logo from "@/assets/logos/exegesis_bg_rm-B.webp";
import { AuthLanguagePicker } from "./AuthLanguagePicker";
import { tt } from "@/components/languages/hardcodedTranslate";
import "./appAuth.css";

type LanguageProps = {
  currentLang: string;
  langLoading: boolean;
  onLanguageChange: (lang: any) => void;
  labels: { primary?: string; european?: string; indian?: string; other?: string };
};

/** Shared app surface for sign-in, registration, verification and recovery. */
export function AppAuthScreen({ children, language, wide = false, isRtl = false, title, subtitle, eyebrow,
  backTo, onBack, compactHeader = false }: {
  children: ReactNode; language?: LanguageProps; wide?: boolean; isRtl?: boolean;
  title?: ReactNode; subtitle?: ReactNode; eyebrow?: string; backTo?: { to: string; label: string };
  onBack?: () => void; compactHeader?: boolean;
}) {
  return <div className="app-auth-page" dir={isRtl ? "rtl" : "ltr"}>
    <div className="app-auth-orb" aria-hidden="true" />
    <div className="app-auth-orb app-auth-orb-low" aria-hidden="true" />
    <header className="app-auth-header">
      {compactHeader
        ? <Link to="/" className="app-auth-brand"><img src={logo} alt="" />{tt("Exegesis Project")}</Link>
        : <img src={logo} alt="Exegesis Project" className="app-auth-logo" />}
      {language && <AuthLanguagePicker {...language} compact />}
    </header>
    <main className={`app-auth-main${wide ? " app-auth-wide" : ""}`}>
      {backTo && <Link to={backTo.to} className="app-auth-back"><ArrowLeft className="size-4 rtl:rotate-180" />{tt(backTo.label)}</Link>}
      {onBack && <button type="button" className="app-auth-back" onClick={onBack}><ArrowLeft className="size-4 rtl:rotate-180" />{tt("Back to sign in")}</button>}
      {(eyebrow || title || subtitle) && <div className="app-auth-heading">
        {eyebrow && <p className="app-auth-eyebrow">{eyebrow}</p>}
        {title && <h1>{title}</h1>}
        {subtitle && <p className="app-auth-subtitle">{subtitle}</p>}
      </div>}
      {children}
    </main>
  </div>;
}
