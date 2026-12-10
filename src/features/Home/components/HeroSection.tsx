"use client";

import { ArrowRight, BookOpen, Settings } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useLanguage } from "@/components/languages/languageProvider";
import { routes } from "@/components/Routes/routes";
import { getGreeting } from "../utils";
import type { UserDashboardVerse } from "../types";
import { tt } from '@/components/languages/hardcodedTranslate';

interface HeroSectionProps {
  userName: string;
  initial: string;
  verse: UserDashboardVerse | null;
}

export default function HeroSection({ userName, initial, verse }: HeroSectionProps) {
  const navigate = useNavigate();
  const { t } = useLanguage();

  return (
    <header className="border-b border-[#d8d2c4] bg-[#faf8f2] dark:border-white/10 dark:bg-[#111b24]">
      <div className="mx-auto max-w-7xl px-[clamp(.75rem,3cqi,2rem)] pb-5 pt-3 [@container(min-width:48rem)]:pb-8 [@container(min-width:48rem)]:pt-5">
        <div className="mb-4 flex items-center justify-between gap-3 [@container(min-width:48rem)]:mb-6">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-full border border-[#1d3a4d]/20 bg-[#e8e1d2] sm:size-11 dark:border-white/15 dark:bg-white/10">
              <span className="font-serif text-base font-semibold text-[#173346] sm:text-lg dark:text-[#f3e8cf]">{initial}</span>
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">{getGreeting(t)}</p>
              <h1 className="break-words font-serif text-lg font-semibold leading-tight text-foreground sm:text-xl">{userName}</h1>
            </div>
          </div>
          <button
            onClick={() => navigate(routes.settings.path)}
            className="flex size-11 shrink-0 items-center justify-center rounded-full border border-[#d8d2c4] bg-transparent transition-colors hover:border-[#173346] hover:bg-[#ebe6da] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary dark:border-white/15 dark:hover:bg-white/10"
            aria-label={tt("Open settings")}
          >
            <Settings className="h-4.5 w-4.5 text-muted-foreground" />
          </button>
        </div>



        <div className={`grid items-stretch gap-3 [@container(min-width:44rem)]:gap-6 ${verse ? "[@container(min-width:44rem)]:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]" : ""}`}>
          <div className="flex min-w-0 flex-col justify-center border-s-2 border-[#b88a44] py-1 ps-3 [@container(min-width:44rem)]:py-4 [@container(min-width:44rem)]:ps-5">
            <p className="mb-1 text-[11px] font-bold uppercase tracking-[0.16em] text-[#946b30] dark:text-[#d9b879]">{tt("Your daily rhythm")}</p>
            <h2 className="max-w-xl break-words font-serif text-[clamp(1.5rem,4.5cqi,2.75rem)] font-semibold leading-[1.1] tracking-tight text-[#173346] dark:text-[#f5f0e5]">{tt("Make room for the Word.")}</h2>
            <p className="mt-2 max-w-md text-sm leading-5 text-muted-foreground [@container(min-width:44rem)]:leading-6">{tt("Read with attention, study with purpose, and carry one truth into the rest of your day.")}</p>
          </div>

          {verse && (
            <button
              onClick={() => navigate(routes.userDailyVerse.path)}
              className="group relative min-w-0 overflow-hidden rounded-2xl bg-[#173346] p-3.5 text-start text-[#f8f3e8] shadow-[0_10px_25px_rgba(23,51,70,0.12)] transition-transform hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b88a44] focus-visible:ring-offset-2 sm:p-5 dark:bg-[#1a3547]"
            >
              <div className="absolute inset-y-0 start-0 w-1 bg-[#c89a51]" />
              <div>
                <div className="mb-2 flex items-center justify-between gap-2 sm:mb-3">
                  <div className="flex min-w-0 items-center gap-2 text-[11px] font-bold uppercase tracking-[0.12em] text-[#d8c9aa]">
                    <BookOpen className="size-4 shrink-0 text-[#d7aa62]" />{tt("Verse of the day")}</div>
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-full border border-white/20 transition-colors group-hover:bg-white/10">
                    <ArrowRight className="h-4 w-4 rtl:rotate-180" />
                  </span>
                </div>
                {verse.verseText && (
                  <blockquote className="line-clamp-3 break-words font-serif text-base leading-6 text-[#fffaf0] sm:line-clamp-4 sm:text-xl sm:leading-7">
                    &ldquo;{verse.verseText}&rdquo;
                  </blockquote>
                )}
                <p className="mt-3 text-xs font-bold uppercase tracking-[0.12em] text-[#d7aa62]">
                  {verse.bookName} {verse.chapter}:{verse.verseNumber}
                </p>
              </div>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
