import { useState } from "react";
import { Link } from "react-router-dom";
import { useLoginPage } from "../hooks/useLoginPage";
import { AppAuthScreen } from "../components/AppAuthScreen";
import { AppButton, AppDivider, AppPasswordField, AppTextField } from "../components/AppTextField";
import loginCopy from "../constants/loginCopy.json";
import googleIcon from "@/assets/icons/google-icon.svg";
import { GuestReadingLink } from "../components/GuestReadingLink";
import { tt } from "@/components/languages/hardcodedTranslate";

export default function Login() {
  const { data: p, actions: a } = useLoginPage();
  const copy = loginCopy[(p.currentLang as keyof typeof loginCopy) || "en"] ?? loginCopy.en;
  const busy = p.isLoading || p.isGoogleLoading;
  const rememberedKey = "exegesis:remembered-email";
  const [remember, setRemember] = useState(() => {
    try { return !!localStorage.getItem(rememberedKey); } catch { return false; }
  });

  const rememberChange = (checked: boolean) => {
    setRemember(checked);
    try {
      if (checked) localStorage.setItem(rememberedKey, p.email.trim().toLowerCase());
      else localStorage.removeItem(rememberedKey);
    } catch { /* The preference is optional. */ }
  };
  const language = {
    currentLang: p.currentLang, langLoading: p.langLoading,
    onLanguageChange: p.setLanguage, labels: p.languageLabels,
  };

  return <AppAuthScreen isRtl={p.isRtl} language={language} title={copy.title}
    subtitle={<>{copy.subtitle}</>}>
    <form onSubmit={event => {
      if (remember) try { localStorage.setItem(rememberedKey, p.email.trim().toLowerCase()); } catch { /* unavailable */ }
      return p.handleLogin(event);
    }} noValidate>
      <fieldset disabled={busy} className="grid gap-[14px]">
        <AppTextField id="email" label={tt(p.emailLabel)} type="email" autoComplete="username" inputMode="email"
          placeholder="you@example.com" value={p.email} onChange={event => p.handleEmailChange(event)}
          onFocus={() => p.handleEmailFocus("email")} onBlur={p.handleEmailBlur} />
        <AppPasswordField id="password" label={tt(p.passwordLabel)} value={p.password}
          onChange={value => a.setPassword(value)} autoComplete="current-password" />
        <div className="app-inline-links">
          <label className="app-check"><input type="checkbox" checked={remember} onChange={e => rememberChange(e.target.checked)} />{tt(copy.rememberEmail)}</label>
          <Link className="app-text-link" to="/forgot-password">{tt(p.forgotPasswordLabel)}</Link>
        </div>
      </fieldset>
      <AppButton type="submit" busy={p.isLoading} disabled={p.isGoogleLoading}>{tt(p.signInLabel)}</AppButton>
      <Link to={p.registerPath} className="app-button app-button-secondary">{tt(copy.create)}</Link>
      <AppDivider>{tt("Or continue with")}</AppDivider>
      <AppButton type="button" className="app-google" busy={p.isGoogleLoading} disabled={p.isLoading}
        onClick={p.handleGoogleLogin}><img src={googleIcon} alt="" />{tt(copy.provider.replace("{provider}", "Google"))}</AppButton>
      <div className="app-guest"><GuestReadingLink disabled={busy} label={copy.guest} /></div>
    </form>
    <div className="app-legal">
      <p>{tt(p.termsLabel)} <Link to="/terms">{tt(p.termsLinkLabel)}</Link> {tt("and")} <Link to="/privacy">{tt(p.privacyLinkLabel)}</Link>.</p>
    </div>
  </AppAuthScreen>;
}
