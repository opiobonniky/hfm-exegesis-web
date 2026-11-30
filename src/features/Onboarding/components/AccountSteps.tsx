import { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Circle,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  UserRound,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { tt } from "@/components/languages/hardcodedTranslate";
import type { OnboardingPageModel } from "../hooks/useOnboarding";
import type { AccountStep } from "../types";
import { ProfilePhotoStep } from "./ProfilePhotoStep";

const passwordRules = [
  { label: "Use at least 8 characters.", test: (value: string) => value.length >= 8 },
  { label: "Add at least one uppercase letter.", test: (value: string) => /[A-Z]/.test(value) },
  { label: "Add at least one lowercase letter.", test: (value: string) => /[a-z]/.test(value) },
  { label: "Add at least one number.", test: (value: string) => /[0-9]/.test(value) },
];

function PasswordHints({ password }: { password: string }) {
  return (
    <ul className="grid gap-2 border-y border-border py-3 text-xs sm:grid-cols-2">
      {passwordRules.map((rule) => {
        const met = rule.test(password);
        const Icon = met ? Check : Circle;
        return (
          <li
            key={rule.label}
            className={`flex items-center gap-2 ${
              met ? "text-emerald-600 dark:text-emerald-400" : "text-muted-foreground"
            }`}
          >
            <Icon className="size-3.5 shrink-0" />
            {tt(rule.label)}
          </li>
        );
      })}
    </ul>
  );
}

function Field({
  id,
  label,
  icon: Icon,
  type = "text",
  value,
  placeholder,
  onChange,
  autoComplete,
  inputMode,
}: {
  id: string;
  label: string;
  icon: typeof UserRound;
  type?: string;
  value: string;
  placeholder?: string;
  onChange: (value: string) => void;
  autoComplete?: string;
  inputMode?: React.HTMLAttributes<HTMLInputElement>["inputMode"];
}) {
  return (
    <label className="block text-sm font-medium" htmlFor={id}>
      {label}
      <span className="relative mt-2 block">
        <Icon className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <input
          id={id}
          type={type}
          value={value}
          placeholder={placeholder}
          onChange={(event) => onChange(event.target.value)}
          autoComplete={autoComplete}
          inputMode={inputMode}
          className="h-12 w-full rounded-xl border bg-card pe-3 ps-10 outline-none focus:ring-2 focus:ring-primary"
        />
      </span>
    </label>
  );
}

export function AccountSteps({ model }: { model: OnboardingPageModel }) {
  const { data: p, actions: a } = model;
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const step: AccountStep = p.state.registrationStep || "details";
  const next = (target: AccountStep) => a.setRegistrationStep(target);

  if (step === "details") {
    return (
      <form
        className="space-y-4"
        onSubmit={(event) => {
          event.preventDefault();
          void a.checkAccountEmail();
        }}
      >
        <Field
          id="onboarding-name"
          label={tt("Name")}
          placeholder={tt("Your name")}
          icon={UserRound}
          value={p.state.name}
          onChange={(name) => a.setField({ name })}
          autoComplete="name"
        />
        <Field
          id="onboarding-email"
          label={tt("Email")}
          placeholder="you@example.com"
          icon={Mail}
          type="email"
          value={p.state.email}
          onChange={(email) => a.setField({ email })}
          autoComplete="email"
          inputMode="email"
        />
        <label className="flex items-start gap-3 border-t border-border pt-4 text-sm">
          <input
            type="checkbox"
            checked={p.state.termsAccepted}
            onChange={(event) => a.setField({ termsAccepted: event.target.checked })}
            className="mt-0.5 size-4 accent-primary"
          />
          <span className="text-muted-foreground">
            {tt("I agree to the")}{" "}
            <a href="/terms" className="font-medium text-primary underline underline-offset-2">
              {tt("Terms of Service")}
            </a>{" "}
            {tt("and")}{" "}
            <a href="/privacy" className="font-medium text-primary underline underline-offset-2">
              {tt("Privacy Policy")}
            </a>
            .
          </span>
        </label>
        {p.error && (
          <p role="alert" className="rounded-xl bg-destructive/10 p-3 text-sm text-destructive">
            {tt(p.error)}
          </p>
        )}
        <Button
          type="submit"
          disabled={p.busy || p.checkingEmail}
          className="min-h-12 w-full gap-2 rounded-xl"
        >
          {p.checkingEmail ? <Loader2 className="size-4 animate-spin" /> : null}
          {tt("Continue")}
          <ArrowRight className="size-4 rtl:rotate-180" />
        </Button>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-4 text-sm">
          <button type="button" onClick={a.signIn} className="font-semibold text-primary">
            {tt("Sign in")}
          </button>
          <button
            type="button"
            onClick={a.continueAsGuest}
            className="text-muted-foreground underline underline-offset-4 hover:text-primary"
          >
            {tt("Continue as guest")}
          </button>
        </div>
        <p className="text-sm text-muted-foreground">
          {tt("Read the Bible as a guest, or sign in to use the free Lab and save your studies.")}
        </p>
      </form>
    );
  }

  if (step === "photo") {
    return (
      <div className="space-y-5">
        <ProfilePhotoStep photo={p.photo} busy={p.busy} onChoose={a.choosePhoto} />
        {p.error && (
          <p role="alert" className="rounded-xl bg-destructive/10 p-3 text-sm text-destructive">
            {tt(p.error)}
          </p>
        )}
        <div className="flex gap-3">
          <Button type="button" variant="outline" disabled={p.busy} onClick={() => next("details")} className="min-h-12 rounded-xl">
            <ArrowLeft className="me-2 size-4 rtl:rotate-180" />
            {tt("Back")}
          </Button>
          <Button type="button" disabled={p.busy} onClick={() => next("password")} className="min-h-12 flex-1 gap-2 rounded-xl">
            {tt(p.photo ? "Continue" : "Skip for now")}
            <ArrowRight className="size-4 rtl:rotate-180" />
          </Button>
        </div>
      </div>
    );
  }

  if (step === "password") {
    return (
      <form
        className="space-y-4"
        onSubmit={(event) => {
          event.preventDefault();
          void a.createAccount();
        }}
      >
        <label className="block text-sm font-medium" htmlFor="onboarding-password">
          {tt("Password")}
          <span className="relative mt-2 block">
            <Lock className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              id="onboarding-password"
              type={showPassword ? "text" : "password"}
              value={p.password}
              placeholder={tt("Create a password")}
              onChange={(event) => a.setPassword(event.target.value)}
              autoComplete="new-password"
              className="h-12 w-full rounded-xl border bg-card pe-11 ps-10 outline-none focus:ring-2 focus:ring-primary"
            />
            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              aria-label={tt(showPassword ? "Hide password" : "Show password")}
              className="absolute end-3 top-1/2 -translate-y-1/2 text-muted-foreground"
            >
              {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </span>
        </label>
        <PasswordHints password={p.password} />
        <label className="block text-sm font-medium" htmlFor="onboarding-confirm-password">
          {tt("Confirm password")}
          <span className="relative mt-2 block">
            <Lock className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              id="onboarding-confirm-password"
              type={showConfirm ? "text" : "password"}
              value={p.confirmPassword}
              onChange={(event) => a.setConfirmPassword(event.target.value)}
              autoComplete="new-password"
              className="h-12 w-full rounded-xl border bg-card pe-11 ps-10 outline-none focus:ring-2 focus:ring-primary"
            />
            <button
              type="button"
              onClick={() => setShowConfirm((value) => !value)}
              aria-label={tt(showConfirm ? "Hide password confirmation" : "Show password confirmation")}
              className="absolute end-3 top-1/2 -translate-y-1/2 text-muted-foreground"
            >
              {showConfirm ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </span>
        </label>
        {p.error && (
          <p role="alert" className="rounded-xl bg-destructive/10 p-3 text-sm text-destructive">
            {tt(p.error)}
          </p>
        )}
        <div className="flex gap-3">
          <Button type="button" variant="outline" onClick={() => next("photo")} className="min-h-12 rounded-xl">
            <ArrowLeft className="me-2 size-4 rtl:rotate-180" />
            {tt("Back")}
          </Button>
          <Button type="submit" disabled={p.busy} className="min-h-12 flex-1 gap-2 rounded-xl">
            {p.busy ? <Loader2 className="size-4 animate-spin" /> : null}
            {tt("Create account")}
            <ArrowRight className="size-4 rtl:rotate-180" />
          </Button>
        </div>
      </form>
    );
  }

  return (
    <div className="space-y-5">
      <label className="block text-sm font-medium" htmlFor="onboarding-code">
        {tt("Verification code")}
        <input
          id="onboarding-code"
          value={p.code}
          onChange={(event) => a.setCode(event.target.value.replace(/\D/g, "").slice(0, 6))}
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={6}
          autoFocus
          dir="ltr"
          className="mt-2 h-16 w-full rounded-xl border bg-card text-center text-2xl font-semibold tracking-[0.5em] outline-none focus:ring-2 focus:ring-primary"
        />
      </label>
      <button
        type="button"
        disabled={p.busy || p.resendSeconds > 0}
        onClick={() => void a.resendCode()}
        className="text-sm font-semibold text-primary disabled:text-muted-foreground"
      >
        {p.resendSeconds
          ? tt("You can resend in {time}.").replace("{time}", `${p.resendSeconds}s`)
          : tt("Resend code")}
      </button>
      {p.error && (
        <p role="alert" className="rounded-xl bg-destructive/10 p-3 text-sm text-destructive">
          {tt(p.error)}
        </p>
      )}
      <Button
        type="button"
        disabled={p.busy || p.code.length !== 6}
        onClick={() => void a.verifyEmail()}
        className="min-h-12 w-full gap-2 rounded-xl"
      >
        {p.busy ? <Loader2 className="size-4 animate-spin" /> : null}
        {tt("Verify your email")}
        <ArrowRight className="size-4 rtl:rotate-180" />
      </Button>
    </div>
  );
}
