"use client";

import { Eye, EyeOff } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface FloatingInputProps {
  id: string;
  label: string;
  icon: LucideIcon;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  focused: boolean;
  setFocused: (id: string | null) => void;
  handleBlur: () => void;
  error: string;
  touched: boolean;
  type?: string;
  autoComplete?: string;
  inputMode?: React.HTMLAttributes<HTMLInputElement>["inputMode"];
  pattern?: string;
  minLength?: number;
  maxLength?: number;
  isPassword?: boolean;
  showPassword?: boolean;
  setShowPassword?: (v: boolean) => void;
  compact?: boolean;
}

export default function FloatingInput({
  id, label, icon: Icon, value, onChange, focused, setFocused,
  handleBlur, error, touched, type = "text", autoComplete = "off", inputMode,
  pattern, minLength, maxLength,
  isPassword, showPassword, setShowPassword, compact = false,
}: FloatingInputProps) {
  return (
    <div className="space-y-1 w-full text-start">
      <div className={cn("group relative flex", compact ? "h-12 sm:h-[3.25rem] xl:h-14" : "h-14")}>
        <div
          className={`w-11 shrink-0 flex items-center justify-center bg-card border border-e-0 rounded-s-2xl transition-all duration-300 shadow-sm ${
            error && touched
              ? "border-red-500 bg-red-50/10"
              : focused
                ? "border-primary"
                : "border-border"
          }`}
        >
          <Icon
            className={`w-[18px] h-[18px] transition-all duration-300 ${
              error && touched
                ? "text-red-500"
                : focused
                  ? "text-primary scale-110"
                  : "text-muted-foreground/70"
            }`}
          />
        </div>
        <div className="relative min-w-0 flex-1">
          <input
            type={isPassword && showPassword ? "text" : type}
            name={id}
            id={id}
            value={value}
            onChange={onChange}
            onFocus={() => setFocused(id)}
            onBlur={handleBlur}
            autoComplete={autoComplete}
            inputMode={inputMode}
            pattern={pattern}
            minLength={minLength}
            maxLength={maxLength}
            aria-invalid={!!(error && touched)}
            aria-describedby={error && touched ? `${id}-error` : undefined}
            className={`peer w-full h-full px-3 pt-4 ${isPassword ? "pe-12" : ""} bg-card border rounded-e-2xl focus:outline-none transition-all duration-300 text-base font-medium shadow-sm ${
              error && touched
                ? "border-red-500 ring-4 ring-red-500/5"
                : focused
                  ? "border-primary ring-4 ring-primary/5"
                  : "border-border"
            }`}
          />
          <label
            htmlFor={id}
            className={`absolute start-3 truncate transition-all duration-300 pointer-events-none font-bold ${isPassword ? "end-12" : "end-2"} ${
               focused || value || type === "date"
                ? `top-2 text-[10px] uppercase tracking-widest ${error && touched ? "text-red-500" : "text-primary"}`
                : "top-1/2 -translate-y-1/2 text-[15px] text-muted-foreground/70 peer-autofill:top-1 peer-autofill:translate-y-0 peer-autofill:text-[10px] peer-autofill:text-primary"
            }`}
          >
            {label}
          </label>
          {isPassword && setShowPassword && (
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              aria-pressed={showPassword}
              className="absolute end-0 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-e-2xl text-muted-foreground/70 transition-colors hover:text-muted-foreground"
            >
              {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
          )}
        </div>
      </div>
      {(!compact || (error && touched)) && <p id={`${id}-error`} role={error && touched ? "alert" : undefined} className={`min-h-4 text-xs text-destructive ps-1 transition-all ${error && touched ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-1"}`}>
        {error && touched ? <span key={error}>{error}</span> : null}
      </p>}
    </div>
  );
}
