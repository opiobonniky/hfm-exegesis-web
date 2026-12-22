import { Lock, Mail } from "lucide-react";
import { AuthFooter } from "./AuthFooter";
import { AuthForgotPasswordLink } from "./AuthForgotPasswordLink";
import { AuthLanguagePicker } from "./AuthLanguagePicker";
import { AuthLoadingButton } from "./AuthLoadingButton";
import { AuthDivider } from "./AuthDivider";
import { AuthAccountLink } from "./AuthAccountLink";
import { RegisterGoogleButton } from "./RegisterGoogleButton";
import FloatingInput from "./FloatingInput";
import { LoginPageModel } from "../types";
import { GuestReadingLink } from "./GuestReadingLink";
import { AuthWaveHeader } from "./AuthWaveHeader";
import { tt } from "@/components/languages/hardcodedTranslate";
import "../theme/mobileLogin.css";

interface LoginFormContentProps {
  p: LoginPageModel;
}

export function LoginFormContent({ p }: LoginFormContentProps) {
  const languagePicker = {
    currentLang: p.currentLang,
    langLoading: p.langLoading,
    onLanguageChange: p.setLanguage,
    labels: p.languageLabels,
  };
  return (
    <main className="login-panel relative flex min-w-0 flex-1 flex-col md:justify-center md:px-10 md:py-[76px]">
      <div className="md:hidden">
        <AuthWaveHeader
          tools={<AuthLanguagePicker {...languagePicker} compact />}
        />
      </div>
      <div className="absolute end-8 top-6 hidden md:block md:[&_button]:text-[14px]">
        <AuthLanguagePicker {...languagePicker} />
      </div>
      <div className="login-content mx-auto w-full max-w-[460px] px-[6vw] md:max-w-[420px] md:space-y-[18px] md:p-0 [&>button]:text-[15px] [&>div:last-child_p]:max-w-none [&>div:last-child_p]:text-[12px] [&>div:last-child_p]:text-muted-foreground">
        <div>
          <h1 className="text-[clamp(28px,4svh,38px)] font-bold leading-tight tracking-tight md:text-[40px]">
            {p.title}
          </h1>
          <p className="mt-2 text-[clamp(14px,3.8vw,17px)] leading-snug text-muted-foreground md:hidden">
            {p.taglineStart}<strong className="text-primary">{p.wordLabel}</strong>{p.taglineEnd}
          </p>
          <p className="mt-3 hidden text-[15px] text-muted-foreground md:block">
            {p.registerPromptLabel}{" "}
            <AuthAccountLink to={p.registerPath} label={p.registerLabel} />
          </p>
        </div>

        <form
          onSubmit={p.handleLogin}
          className="md:space-y-[16px] md:pt-3 md:[&_.group]:h-[56px] [&_.group>div:first-child]:w-[46px] [&_input]:text-[16px] [&_a]:text-[14px]"
        >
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
            className="h-auto min-h-[var(--login-control,50px)] px-3 py-2 text-primary-foreground"
          >
            {p.signInLabel}
          </AuthLoadingButton>
        </form>

        <div className="space-y-[var(--login-gap,15px)] md:space-y-5 [&>button]:min-h-[var(--login-control,50px)] [&>button]:text-[15px] [&>div>span]:text-[13px] [&>div>div]:bg-border">
          <AuthDivider label={tt("Or continue with")} />
          <RegisterGoogleButton
            label={p.signInWithGoogleLabel}
            isLoading={p.isGoogleLoading}
            disabled={p.isLoading}
            onClick={p.handleGoogleLogin}
          />
          <p className="text-center text-[15px] text-muted-foreground md:hidden">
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
      </div>
    </main>
  );
}
