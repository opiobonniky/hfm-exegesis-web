"use client";

import { BookMarked, Star, Heart, Settings, History, type LucideIcon } from "lucide-react";
import { routes } from "@/components/Routes/routes";
import type { NavigateFunction } from "react-router-dom";
import { tt } from '@/components/languages/hardcodedTranslate';
interface QuickLink {
  label: string;
  icon: LucideIcon;
  route: string;
}
const QUICK_LINKS: QuickLink[] = [
  { label: tt("Highlights"), icon: Star, route: routes.highlights.path },
  { label: tt("Notes"), icon: BookMarked, route: routes.notes.path },
  { label: tt("Favorites"), icon: Heart, route: routes.favorites.path },
  { label: tt("History"), icon: History, route: routes.history.path },
  { label: tt("Settings"), icon: Settings, route: routes.settings.path },
];
interface QuickAccessIconsProps {
  navigate: NavigateFunction;
}
export default function QuickAccessIcons({ navigate }: QuickAccessIconsProps)

{
  return (
      <section>
        <h2 className="mb-3 text-[11px] font-bold uppercase tracking-[0.18em] text-muted-foreground">{tt("Quick access")}</h2>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,3.1rem),1fr))] gap-px overflow-hidden rounded-2xl border border-[#d8d2c4] bg-[#e2ddd2] dark:border-white/10 dark:bg-white/10">
          {QUICK_LINKS.map((link) => (
              <button
                  key={link.label}
                  onClick={() => navigate(link.route)}
                  className="flex min-h-14 min-w-0 flex-col items-center justify-center gap-1.5 bg-[#faf8f2] px-1 py-2 transition-colors hover:bg-[#f0ece2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary dark:bg-[#111b24] dark:hover:bg-[#192731]"
              >
                <link.icon className="h-4 w-4 text-[#785724] dark:text-[#d7aa62]" />
                <span className="max-w-full break-words text-[11px] font-semibold leading-tight text-muted-foreground">{link.label}</span>
              </button>
          ))}
        </div>
      </section>
  )
}
