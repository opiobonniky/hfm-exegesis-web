import { Lock, Mail } from "lucide-react";
import { AuthFooter } from "./AuthFooter";
import { AuthForgotPasswordLink } from "./AuthForgotPasswordLink";
import { AuthFormHeader } from "./AuthFormHeader";
import { AuthFormWrapper } from "./AuthFormWrapper";
import { AuthLanguagePicker } from "./AuthLanguagePicker";
import { AuthLoadingButton } from "./AuthLoadingButton";
import { AuthDivider } from "./AuthDivider";
import { AuthAccountLink } from "./AuthAccountLink";
import { RegisterGoogleButton } from "./RegisterGoogleButton";
import { AuthLogo } from "./AuthLogo";
import FloatingInput from "./FloatingInput";
import { LoginPageModel } from "../types";
import { GuestReadingLink } from "./GuestReadingLink";
import { AuthWaveHeader } from "./AuthWaveHeader";
import { tt } from "@/components/languages/hardcodedTranslate";

interface LoginFormContentProps {
  p: LoginPageModel;
  logoSrc: string;
}

export function LoginFormContent({ p, logoSrc }: LoginFormContentProps) {
  const languagePicker = {
    currentLang: p.currentLang,
    langLoading: p.langLoading,
    onLanguageChange: p.setLanguage,
    labels: p.languageLabels,
  };
  return (
    <AuthFormWrapper
      header={
        <AuthWaveHeader
          tools={<AuthLanguagePicker {...languagePicker} compact />}
        />
      }
    >
      <div className="hidden xl:block">
        <AuthLogo src={logoSrc} size="size-24" linkTo="/" />
      </div>
      <div className="xl:hidden">
        <h1 className="text-2xl font-bold tracking-tight sm:text-[1.75rem]">
          {p.title}
        </h1>
        <div
          aria-hidden="true"
          className="mt-2 h-1 w-9 rounded-full bg-primary"
        />
      </div>
      <div className="hidden space-y-4 xl:block">
        <AuthFormHeader title={p.title} subtitle={p.subtitle} />
        <AuthLanguagePicker {...languagePicker} />
      </div>

      <form onSubmit={p.handleLogin} className="space-y-3 xl:space-y-4">
        <FloatingInput
          id="email"
          label={p.emailLabel}
          icon={Mail}
          value={p.email}
          onChange={p.handleEmailChange}
          focused={p.emailFocused}
          setFocused={p.handleEmailFocus}
          handleBlur={p.handleEmailBlur}
          error=""
          touched={false}
          type="text"
          autoComplete="username"
          compact
        />
        <FloatingInput
          id="password"
          label={p.passwordLabel}
          icon={Lock}
          value={p.password}
          onChange={p.handlePasswordChange}
          focused={p.passwordFocused}
          setFocused={p.handlePasswordFocus}
          handleBlur={p.handlePasswordBlur}
          error=""
          touched={false}
          type={p.showPassword ? "text" : "password"}
          autoComplete="current-password"
          isPassword
          showPassword={p.showPassword}
          setShowPassword={p.setShowPassword}
          compact
        />
        <AuthForgotPasswordLink label={p.forgotPasswordLabel} />
        <AuthLoadingButton
          loading={p.isLoading}
          disabled={p.isGoogleLoading}
          className="min-h-12 h-auto px-3 py-2 xl:min-h-14"
        >
          {p.signInLabel}
        </AuthLoadingButton>
      </form>

      <div className="space-y-3">
        <AuthDivider label={tt("Or continue with")} />
        <RegisterGoogleButton
          label={p.signInWithGoogleLabel}
          isLoading={p.isGoogleLoading}
          disabled={p.isLoading}
          onClick={p.handleGoogleLogin}
        />
        <p className="text-center text-sm text-muted-foreground">
          {p.registerPromptLabel}{" "}
          <AuthAccountLink to={p.registerPath} label={p.registerLabel} />
        </p>
      </div>

      <GuestReadingLink disabled={p.isLoading || p.isGoogleLoading} />
      <AuthFooter
        termsLabel={p.termsLabel}
        termsLinkLabel={p.termsLinkLabel}
        privacyLabel={p.privacyLabel}
        privacyLinkLabel={p.privacyLinkLabel}
        additionalNote={p.additionalNote}
      />
    </AuthFormWrapper>
  );
}
