/**
 * AuthMobileLogo — mobile logo section for Auth pages.
 */
import { APP_NAME } from "@/lib/branding";

interface AuthMobileLogoProps {
  src: string;
  appName?: string;
}

export function AuthMobileLogo({ src, appName = APP_NAME.toUpperCase() }: AuthMobileLogoProps) {
  return (
    <div className="lg:hidden flex items-center gap-3 mb-8">
      <img src={src} alt="" className="w-8 h-8 rounded-lg" />
      <span className="text-lg font-bold" style={{ fontFamily: "'Cinzel', serif" }}>{appName}</span>
    </div>
  );
}
