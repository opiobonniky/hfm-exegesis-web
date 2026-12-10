"use client";

import { Microscope, ArrowRight } from "lucide-react";
import type { UserDashboardSession } from "../types";
import { tt } from '@/components/languages/hardcodedTranslate';
interface StudySessionCardProps {
  session: UserDashboardSession;
  onPress?: () => void;
}
export default function StudySessionCard({ session, onPress }: StudySessionCardProps) {
  return (
    <section>
      <h2 className="mb-2 text-[11px] font-bold uppercase tracking-[0.18em] text-muted-foreground">{tt("In progress")}</h2>
      <button
        onClick={onPress}
        className="flex w-full items-center gap-3 rounded-xl border border-[#173346] bg-[#173346] p-3 text-start text-white shadow-[0_12px_30px_rgba(23,51,70,0.12)] transition-transform hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b88a44] focus-visible:ring-offset-2 sm:p-4 dark:border-[#294b61] dark:bg-[#1a3547]"
      >
        <div className="flex size-9 shrink-0 items-center justify-center rounded-full border border-white/20 bg-white/5">
          <Microscope className="h-5 w-5 text-[#d7aa62]" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="break-words font-serif text-base font-semibold text-[#fffaf0] sm:text-lg">{session.passageRef || tt("Continue your study")}</p>
          <p className="mt-1 text-xs capitalize text-white/60">{session.currentStage ? `${session.currentStage} stage` : tt("Pick up where you left off")}</p>
        </div>
        <ArrowRight className="size-4 shrink-0 text-white/60 rtl:rotate-180" />
      </button>
    </section>
  )}
