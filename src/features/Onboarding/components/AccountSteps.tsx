import { useState } from "react";
import { ArrowLeft, ArrowRight, Check, Circle } from "lucide-react";
import { tt } from "@/components/languages/hardcodedTranslate";
import { AppButton, AppPasswordField, AppTextField } from "@/features/Auth/components/AppTextField";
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
    <ul className="app-password-rules">
      {passwordRules.map((rule) => {
        const met = rule.test(password);
        const Icon = met ? Check : Circle;
        return (
          <li key={rule.label} className={met ? "is-met" : ""}>
            <Icon className="size-3.5 shrink-0" aria-hidden="true" />
            {tt(rule.label)}
          </li>
        );
      })}
    </ul>
  );
}

function FormError({ message }: { message?: string }) {
  return message ? <p role="alert" className="app-form-error">{tt(message)}</p> : null;
}

function BackButton({ onClick, disabled }: { onClick: () => void; disabled?: boolean }) {
  return (
    <AppButton type="button" secondary onClick={onClick} disabled={disabled} className="app-button-compact">
      <ArrowLeft className="size-4 rtl:rotate-180" aria-hidden="true" />
      {tt("Back")}
    </AppButton>
  );
}

export function AccountSteps({ model }: { model: OnboardingPageModel }) {
  const { data: p, actions: a } = model;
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
        <AppTextField
          id="onboarding-name"
          label={tt("Name")}
          placeholder={tt("Your name")}
          value={p.state.name}
          onChange={(event) => a.setField({ name: event.target.value })}
          autoComplete="name"
          disabled={p.busy}
        />
        <AppTextField
          id="onboarding-email"
          label={tt("Email")}
          placeholder="you@example.com"
          type="email"
          value={p.state.email}
          onChange={(event) => a.setField({ email: event.target.value })}
          autoComplete="email"
          inputMode="email"
          disabled={p.busy}
        />
        <label className="app-check app-check-block">
          <input
            type="checkbox"
            checked={p.state.termsAccepted}
            onChange={(event) => a.setField({ termsAccepted: event.target.checked })}
          />
          <span>
            {tt("I agree to the")}{" "}
            <a href="/terms">{tt("Terms of Service")}</a>{" "}
            {tt("and")}{" "}
            <a href="/privacy">{tt("Privacy Policy")}</a>.
          </span>
        </label>
        <FormError message={p.error} />
        <AppButton type="submit" busy={p.checkingEmail} disabled={p.busy}>
          {tt("Continue")}
          <ArrowRight className="size-4 rtl:rotate-180" aria-hidden="true" />
        </AppButton>
        <div className="app-guest">
          <button type="button" onClick={a.continueAsGuest} className="app-text-link">
            {tt("Continue as guest")}
          </button>
        </div>
        <p className="app-muted-note">
          {tt("Read the Bible as a guest, or sign in to use the free Lab and save your studies.")}
        </p>
      </form>
    );
  }

  if (step === "photo") {
    return (
      <div className="space-y-5">
        <ProfilePhotoStep photo={p.photo} busy={p.busy} onChoose={a.choosePhoto} />
        <FormError message={p.error} />
        <div className="app-button-row">
          <BackButton onClick={() => next("details")} disabled={p.busy} />
          <AppButton type="button" disabled={p.busy} onClick={() => next("password")}>
            {tt(p.photo ? "Continue" : "Skip for now")}
            <ArrowRight className="size-4 rtl:rotate-180" aria-hidden="true" />
          </AppButton>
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
        <AppPasswordField
          id="onboarding-password"
          label={tt("Password")}
          value={p.password}
          onChange={a.setPassword}
          autoComplete="new-password"
          disabled={p.busy}
        />
        <PasswordHints password={p.password} />
        <AppPasswordField
          id="onboarding-confirm-password"
          label={tt("Confirm password")}
          value={p.confirmPassword}
          onChange={a.setConfirmPassword}
          autoComplete="new-password"
          disabled={p.busy}
        />
        <FormError message={p.error} />
        <div className="app-button-row">
          <BackButton onClick={() => next("photo")} disabled={p.busy} />
          <AppButton type="submit" busy={p.busy}>
            {tt("Create account")}
            <ArrowRight className="size-4 rtl:rotate-180" aria-hidden="true" />
          </AppButton>
        </div>
      </form>
    );
  }

  return (
    <div className="space-y-5">
      <AppTextField
        id="onboarding-code"
        label={tt("Verification code")}
        value={p.code}
        onChange={(event) => a.setCode(event.target.value.replace(/\D/g, "").slice(0, 6))}
        type="text"
        name="verification_code"
        inputMode="numeric"
        autoComplete="one-time-code"
        pattern="[0-9]{6}"
        minLength={6}
        maxLength={6}
        autoFocus
        dir="ltr"
        inputClassName="app-code-input"
      />
      <button
        type="button"
        disabled={p.busy || p.resendSeconds > 0}
        onClick={() => void a.resendCode()}
        className="app-text-link self-start disabled:opacity-50"
      >
        {p.resendSeconds
          ? tt("You can resend in {time}.").replace("{time}", `${p.resendSeconds}s`)
          : tt("Resend code")}
      </button>
      <FormError message={p.error} />
      <AppButton
        type="button"
        disabled={p.busy || p.code.length !== 6}
        busy={p.busy}
        onClick={() => void a.verifyEmail()}
      >
        {tt("Verify your email")}
        <ArrowRight className="size-4 rtl:rotate-180" aria-hidden="true" />
      </AppButton>
    </div>
  );
}
