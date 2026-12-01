import { motion } from "framer-motion";
import { tt } from "@/components/languages/hardcodedTranslate";
import type { LandingStepItem } from "../../types";
import { animCardUp, animStagger } from "./animations";

interface StudyStepsProps {
  steps: LandingStepItem[];
  className: string;
  animate?: boolean;
}

export function StudySteps({ steps, className, animate = false }: StudyStepsProps) {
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
          <div className="relative flex h-full flex-col rounded-[1.75rem] border border-border bg-card p-6 transition-all duration-500 hover:shadow-xl">
            <span aria-hidden="true" className="absolute end-5 top-5 text-4xl font-black leading-none text-brand-primary/10">
              {index + 1}
            </span>
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-bg transition-colors duration-500 group-hover:bg-brand-primary">
              <step.icon aria-hidden="true" className="h-5 w-5 text-brand-primary group-hover:text-white" />
            </div>
            <h3 className="mb-2 font-[family-name:var(--font-heading)] text-base font-black tracking-tight text-brand-primary">
              {step.title}
            </h3>
            <p className="text-sm font-medium leading-relaxed text-muted-foreground">{step.description}</p>
          </div>
        </motion.li>
      ))}
    </motion.ol>
  );
}
