import { useState, type ReactNode } from "react";
import { DevotionStickyHeader } from "@/features/DailyContent/components/DevotionStickyHeader";
import { useLanguage } from "@/components/languages/languageProvider";
import { tt } from "@/components/languages/hardcodedTranslate";
import "@/features/DailyContent/theme/userDevotions.css";
import "../theme/dictionary.css";

interface StrongsDictionaryShellProps {
  children: ReactNode;
  onBack: () => void;
  onRefresh?: () => void;
  refreshing: boolean;
}

export function StrongsDictionaryShell({ children, onBack, onRefresh, refreshing }: StrongsDictionaryShellProps) {
  const { isRtl } = useLanguage();
  const [scrolled, setScrolled] = useState(false);
  return (
    <div className="book-prologue-view user-devotions strongs-reader h-full overflow-y-auto" dir={isRtl ? "rtl" : "ltr"}
      onScroll={event => setScrolled(event.currentTarget.scrollTop > 4)}>
      <DevotionStickyHeader title={tt("Word study")} scrolled={scrolled} refreshing={refreshing}
        onBack={onBack} onRefresh={onRefresh} refreshLabel={tt("Refresh dictionary")} />
      <main className="prologue-page-shell">{children}</main>
    </div>
  );
}

interface StrongsStudyGridProps {
  children: ReactNode;
}

export function StrongsStudyGrid({ children }: StrongsStudyGridProps) {
  return (
    <div>
      {children}
    </div>
  );
}
