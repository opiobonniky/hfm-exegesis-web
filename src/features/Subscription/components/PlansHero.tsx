import { motion } from "framer-motion";
import { ShieldCheck } from "lucide-react";
import { tt } from "@/components/languages/hardcodedTranslate";
import type { PlansHeroProps } from "../types";
import { cn } from "@/lib/utils";

export function PlansHero({ eyebrow, title, body, compact = false }: PlansHeroProps & { compact?: boolean }) {
  return (
    <section className={cn("relative overflow-hidden bg-brand-dark",
      compact ? "px-3 py-4 text-start sm:px-5 sm:py-6 lg:px-8"
        : "px-4 pb-12 pt-28 text-center sm:px-6 sm:pb-16 sm:pt-32 lg:px-12 lg:pt-40")}>
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.18]"
        style={{
          backgroundImage:
            "radial-gradient(circle at 20% 20%, rgba(255,255,255,0.35) 0, transparent 45%), radial-gradient(circle at 80% 0%, rgba(255,255,255,0.25) 0, transparent 40%)",
        }}
        aria-hidden="true"
      />
      <div className={cn("relative mx-auto w-full", compact ? "max-w-5xl" : "max-w-4xl")}>
        <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: "easeOut" }}>
          <p className="text-brand-accent font-black uppercase tracking-[0.3em] text-[10px] sm:text-xs">{eyebrow}</p>
          <h1 className={cn("break-words font-black font-[family-name:var(--font-heading)] leading-[1.1] tracking-tight text-white",
            compact ? "mt-1 text-2xl sm:text-3xl lg:text-4xl" : "mt-5 text-3xl sm:text-4xl md:text-5xl lg:text-6xl")}>
            {title}
          </h1>
          <p className={cn("max-w-2xl break-words text-sm font-medium text-white/75",
            compact ? "mt-2 leading-5" : "mx-auto mt-6 leading-relaxed sm:text-base md:text-lg")}>
            {body}
          </p>
          <p className={cn("inline-flex max-w-full items-center gap-2 text-xs font-semibold text-white/80",
            compact ? "mt-3" : "mt-7 rounded-full border border-white/15 bg-white/5 px-4 py-2")}>
            <ShieldCheck className="size-4 shrink-0 text-brand-accent" aria-hidden="true" />
            {tt("Bible reading is always free. No paywall on Scripture.")}
          </p>
        </motion.div>
      </div>
    </section>
  );
}
