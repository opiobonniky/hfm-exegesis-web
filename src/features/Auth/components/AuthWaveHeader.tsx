import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft } from "lucide-react";
import logo from "@/assets/logos/exegesis_bg_rm.webp";
import { APP_NAME } from "@/lib/branding";
import { tt } from "@/components/languages/hardcodedTranslate";
import { cn } from "@/lib/utils";

export function AuthWaveHeader({ tools, back, recovery = false }: {
  tools?: ReactNode;
  back?: { to: string } | { onClick: () => void };
  recovery?: boolean;
}) {
  const backClass = "absolute start-4 top-3 z-10 grid size-11 place-items-center rounded-2xl border border-white/30 bg-background text-foreground focus-visible:ring-2 focus-visible:ring-ring";

  return (
    <header className={cn(
      "relative grid shrink-0 place-items-center overflow-hidden bg-gradient-to-b from-brand-primary-dark to-brand-primary pb-7 xl:hidden [@media(max-height:530px)]:h-28 [@media(max-height:530px)]:pb-4",
      recovery ? "h-[clamp(9rem,23vw,12rem)]" : "h-[clamp(11rem,28vw,15rem)]",
    )}>
      <svg aria-hidden="true" viewBox="0 0 400 224" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 size-full rtl:-scale-x-100">
        <path fill="none" stroke="white" strokeOpacity=".2" strokeWidth="1.2"
          d="M-20 56C21 64 47 46 47 23S32-4 28-18M-19 69C26 76 60 51 60 23S46-4 42-19M-18 81C30 88 73 57 73 24S60-5 55-22M82-9C86 25 116 40 146 40S208 22 225-9M67-10C73 33 108 53 146 53S220 30 239-9M-17 99C32 104 65 90 96 65S128 63 146 76 179 101 207 78 262 53 293 66 330 99 367 81 404 55 422 53M-19 115C41 118 76 101 103 81S135 79 155 91 187 106 216 90 258 68 288 79 332 111 371 95 405 71 423 68M-23 135C28 130 46 149 73 148S120 116 152 117 202 138 240 125 295 109 322 126 359 147 421 115M-20 155C25 147 43 166 75 162S120 132 151 132 206 152 243 140 294 123 323 142 372 160 420 131M292-20C291 9 304 39 330 41S375 22 368-4M277-18C277 24 297 53 330 54S387 30 382-12M262-19C262 29 288 67 330 67S405 32 395-12" />
        <path className="fill-background" d="M0 176C73 158 123 166 181 190C230 213 270 224 318 224C348 224 376 220 400 212V224H0Z" />
      </svg>
      {back && ("to" in back
        ? <Link to={back.to} className={backClass} aria-label={tt("Back to sign in")}><ChevronLeft className="size-5 rtl:rotate-180" /></Link>
        : <button type="button" onClick={back.onClick} className={backClass} aria-label={tt("Back")}><ChevronLeft className="size-5 rtl:rotate-180" /></button>)}
      {tools && <div className="absolute end-4 top-3 z-10">{tools}</div>}
      <Link to="/" className={cn(
        "relative grid place-items-center rounded-full bg-white shadow-md focus-visible:ring-2 focus-visible:ring-ring dark:bg-slate-100 [@media(max-height:530px)]:size-[4.25rem]",
        recovery ? "size-24 sm:size-28" : "size-28 sm:size-36",
      )}>
        <img src={logo} alt={APP_NAME} className="absolute inset-[13%] size-[74%] object-contain" />
      </Link>
    </header>
  );
}
