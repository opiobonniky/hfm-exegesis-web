import { motion } from "framer-motion";
import { tt } from "@/components/languages/hardcodedTranslate";
import type { LandingStepItem } from "../../types";
import { animCardUp, animStagger } from "./animations";
import { cn } from "@/lib/utils";

interface StudyStepsProps {
  steps: LandingStepItem[];
  className: string;
  animate?: boolean;
  compact?: boolean;
}

export function StudySteps({ steps, className, animate = false, compact = false }: StudyStepsProps) {
  return (
    <motion.ol
      role="list"
      aria-label={tt("Study Approach")}
      variants={animate ? animStagger : undefined}
      initial={animate ? "hidden" : false}
      whileInView={animate ? "visible" : undefined}
      viewport={{ once: true, margin: "-60px" }}
      className={className}
    >
      {steps.map((step, index) => (
        <motion.li key={step.title} variants={animate ? animCardUp : undefined} className="group h-full">
          <div className={cn("relative flex h-full min-w-0 flex-col border border-border bg-card transition-all duration-500 hover:shadow-xl",
            compact ? "rounded-xl p-3 sm:p-4" : "rounded-[1.75rem] p-6")}>
            <span aria-hidden="true" className={cn("absolute font-black leading-none text-brand-primary/10", compact ? "end-3 top-3 text-2xl" : "end-5 top-5 text-4xl")}>
              {index + 1}
            </span>
            <div className={cn("flex items-center justify-center bg-brand-bg transition-colors duration-500 group-hover:bg-brand-primary", compact ? "mb-2 size-8 rounded-lg" : "mb-4 size-11 rounded-2xl")}>
              <step.icon aria-hidden="true" className="h-5 w-5 text-brand-primary group-hover:text-white" />
            </div>
            <h3 className={cn("break-words font-[family-name:var(--font-heading)] font-black tracking-tight text-brand-primary", compact ? "mb-1 text-sm" : "mb-2 text-base")}>
              {step.title}
            </h3>
            <p className={cn("break-words font-medium text-muted-foreground", compact ? "text-xs leading-5" : "text-sm leading-relaxed")}>{step.description}</p>
          </div>
        </motion.li>
      ))}
    </motion.ol>
  );
}
