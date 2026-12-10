/**
 * AuthBrandedPanel — decorative branded panel for desktop split-screen Auth pages.
 * Used by Login, ForgotPassword, VerifyAccount.
 */
import { ReactNode } from "react";
import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";
import logoImage from "@/assets/logos/exegesis_bg_rm.webp";
import { APP_NAME } from "@/lib/branding";
import { tt } from '@/components/languages/hardcodedTranslate';

interface Props {
  /** Quote text */
  quote?: string;
  /** Attribution for the quote */
  attribution?: string;
  /** Tagline below the logo */
  tagline?: ReactNode;
  /** Extra content below the quote */
  children?: ReactNode;
  /** RTL-aware classes */
  isRtl?: boolean;
}

export function AuthBrandedPanel({
  quote,
  attribution,
  tagline,
  children,
  isRtl,
}: Props) {
  return (
    <div className="relative hidden w-1/2 shrink-0 overflow-hidden bg-brand-dark xl:flex">
      {/* Decorative blobs */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 right-0 w-full h-full bg-gradient-to-br from-primary/20 via-transparent to-transparent opacity-50" />
        <div
          className={cn(
            "absolute -top-24 w-96 h-96 bg-primary/10 rounded-full blur-[100px] animate-pulse",
            isRtl ? "-left-24" : "-right-24",
          )}
          style={{ animationDuration: "8s" }}
        />
        <div
          className={cn(
            "absolute bottom-1/4 w-72 h-72 bg-accent/10 rounded-full blur-[80px] animate-pulse",
            isRtl ? "-right-24" : "-left-24",
          )}
          style={{ animationDuration: "10s", animationDelay: "2s" }}
        />
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage:
              "radial-gradient(circle at 2px 2px, white 1px, transparent 0)",
            backgroundSize: "32px 32px",
          }}
        />
      </div>

      {/* Content */}
      <div className="relative z-10 flex w-full flex-col items-center justify-center px-12 py-16 text-center">
        <div
          className="anim-fade space-y-8"
          style={{ animationDelay: "0.1s" }}
        >
          {/* Logo */}
          <div className="relative inline-block">
            <div className="absolute inset-0 bg-primary/20 blur-[60px] rounded-full" />
            <Link
              to="/"
              className="relative flex size-[clamp(8rem,23vh,15rem)] items-center justify-center rounded-[2rem] border border-white/10 bg-card/5 p-6 shadow-2xl backdrop-blur-2xl transition-colors hover:border-white/20"
            >
              <img
                src={logoImage}
                alt={APP_NAME}
                className="w-full h-full object-contain filter drop-shadow-2xl"
              />
            </Link>
          </div>

          {/* Text */}
          <div className="space-y-6 max-w-lg">
            {tagline && (
              <h2 className="text-4xl md:text-5xl font-black text-white tracking-tighter leading-tight">
                {tagline}
              </h2>
            )}
            <div className="h-1.5 w-20 bg-primary mx-auto rounded-full" />
            {quote && (
              <blockquote className="text-xl md:text-2xl text-white/70 font-medium italic leading-relaxed">
                &ldquo;{quote}&rdquo;
              </blockquote>
            )}
            {attribution && (
              <p className="text-muted-foreground font-bold uppercase tracking-[0.2em] text-sm">
                {attribution}
              </p>
            )}
            {children}
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="absolute bottom-5 start-0 flex w-full items-center justify-between px-12 text-xs font-bold uppercase tracking-widest text-muted-foreground anim-fade" style={{ animationDelay: "0.5s" }}>
        <span>© {new Date().getFullYear()} {APP_NAME}</span>
        <div className="flex gap-6">
          <span className="hover:text-white cursor-pointer transition-colors">{tt("Instagram")}</span>
          <span className="hover:text-white cursor-pointer transition-colors">{tt("Twitter")}</span>
        </div>
      </div>
    </div>
  );
}
