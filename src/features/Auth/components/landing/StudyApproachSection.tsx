import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LandingSectionHeader } from "./LandingSectionHeader";
import { StudySteps } from "./StudySteps";
import { tt } from "@/components/languages/hardcodedTranslate";
import type { StudyApproachSectionProps } from "../../types";

export function StudyApproachSection({ eyebrow, title, lead, steps, ctaLabel, ctaHref }: StudyApproachSectionProps) {
  return (
    <section id="approach" className="py-14 sm:py-20 md:py-24 px-4 sm:px-6 lg:px-12 bg-background">
      <div className="w-full max-w-screen-xl mx-auto">
        <LandingSectionHeader eyebrow={eyebrow} title={title} lead={lead} />

        <StudySteps
          steps={steps}
          animate
          className="mt-10 sm:mt-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 sm:gap-5"
        />

        <div className="mt-10 sm:mt-12 flex justify-center">
          <Link to={ctaHref}>
            <Button className="bg-brand-primary text-white hover:bg-brand-primary-dark px-8 py-6 rounded-2xl font-black text-xs sm:text-sm uppercase tracking-widest shadow-xl shadow-brand-primary/20">
              {ctaLabel}
              <ArrowRight className="ml-2 w-4 h-4" />
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
}
