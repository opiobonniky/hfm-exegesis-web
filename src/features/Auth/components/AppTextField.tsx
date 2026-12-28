import { useState, type InputHTMLAttributes, type ReactNode } from "react";
import { Eye, EyeOff } from "lucide-react";
import { tt } from "@/components/languages/hardcodedTranslate";

/** Mobile-style outlined field: persistent label above the control. */
export function AppTextField({ id, label, error, hint, className = "", inputClassName = "", end, ...props }:
  Omit<InputHTMLAttributes<HTMLInputElement>, "className"> & {
    id: string; label: string; error?: string; hint?: ReactNode; className?: string; inputClassName?: string; end?: ReactNode;
  }) {
  return <label className={`app-field ${className}`} htmlFor={id}>
    <span className="app-field-label">{label}</span>
    <span className="app-field-control">
      <input id={id} className={inputClassName} dir={props.dir || "auto"} {...props} aria-invalid={!!error}
        aria-describedby={error ? `${id}-error` : undefined} />
      {end}
    </span>
    {error && <span id={`${id}-error`} role="alert" className="app-field-error">{error}</span>}
  </label>;
}

export function AppPasswordField({ id, label, value, onChange, autoComplete = "current-password", error, hint, disabled }: {
  id: string; label: string; value: string; onChange: (value: string) => void;
  autoComplete?: string; error?: string; hint?: ReactNode; disabled?: boolean;
}) {
  const [visible, setVisible] = useState(false);
  return <AppTextField id={id} label={label} value={value} type={visible ? "text" : "password"}
    onChange={event => onChange(event.target.value)} autoComplete={autoComplete} error={error} hint={hint}
    disabled={disabled} className="app-field-password"
    end={<button type="button" className="app-field-eye" onClick={() => setVisible(v => !v)}
      aria-label={tt(visible ? "Hide password" : "Show password")} aria-pressed={visible} disabled={disabled}>
      {visible ? <EyeOff size={19} /> : <Eye size={19} />}
    </button>} />;
}

export function AppButton({ children, secondary, busy, className = "", ...props }:
  React.ButtonHTMLAttributes<HTMLButtonElement> & { secondary?: boolean; busy?: boolean }) {
  return <button {...props} disabled={props.disabled || busy}
    className={`app-button${secondary ? " app-button-secondary" : " app-button-primary"} ${className}`}>
    {busy && <span className="app-button-spinner" aria-hidden="true" />}{children}
  </button>;
}

export function AppDivider({ children }: { children: ReactNode }) {
  return <div className="app-divider"><span>{children}</span></div>;
}
