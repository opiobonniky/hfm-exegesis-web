/**
 * AuthFormWrapper — right-panel wrapper for Auth form pages.
 * Provides consistent padding, max-width, and scroll behavior.
 */
import { ReactNode } from "react";

interface Props {
  children: ReactNode;
  header?: ReactNode;
  /** Extra class names on the wrapper */
  className?: string;
}

export function AuthFormWrapper({ children, header, className = "" }: Props) {
  return (
    <main className="flex min-w-0 flex-1 flex-col xl:justify-center xl:px-12 xl:py-8">
      {header}
      <div className={`mx-auto w-full max-w-md space-y-4 px-[clamp(1rem,5vw,1.75rem)] pb-6 pt-2 xl:space-y-6 xl:px-0 xl:py-0 ${className}`}>
        {children}
      </div>
    </main>
  );
}
