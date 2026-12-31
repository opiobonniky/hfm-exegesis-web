// Verse explanation drawer — right-side panel matching app's section layout
import {
  BookOpen, Loader2, Lightbulb, GraduationCap, BookMarked,
  Feather, Layers, Sparkles, ScrollText, ListChecks, RefreshCcw, ChevronRight,
} from "lucide-react";
import {
  Sheet, SheetClose, SheetContent, SheetDescription, SheetHeader, SheetTitle,
} from "@/components/ui/sheet";
import type { LucideIcon } from "lucide-react";
import type { ExplanationWordStudy, VerseExplanationDrawerProps } from "../types";
import { explanationReferenceLabel, parseJsonList } from "../utils/readerPresentation";
import { studyStrongsText } from "@/features/DailyContent/helpers/editorContent";
import { wordStudyLabel } from "@/utilities/wordStudyLabel";
import { tt } from '@/components/languages/hardcodedTranslate';
import { useLanguage } from '@/components/languages/languageProvider';
import { displayDigits } from '@/services/numberLocale/format';

/** Section header with icon + label */
function Section({ icon: Icon, label, children }: { icon: LucideIcon; label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2.5">
      <div className="flex items-center gap-2">
        <Icon className="w-4 h-4 text-primary" />
        <h4 className="text-xs font-bold text-primary uppercase tracking-wider">{label}</h4>
      </div>
      <div className="pl-1">{children}</div>
    </div>
  );
}

/** Sub-label for grouped content */
function SubLabel({ label }: { label: string }) {
  return <p className="text-[10px] font-bold text-primary/70 uppercase tracking-wider mt-3 mb-1">{label}</p>;
}

/** Numbered list */
function NumberedList({ items }: { items: string[] }) {
  const { lang } = useLanguage();
  return (
    <div className="space-y-2">
      {items.map((item, i) => (
        <div key={i} className="flex gap-2.5 items-start">
          <span className="w-5 h-5 rounded-md bg-primary/10 flex items-center justify-center text-[10px] font-bold text-primary shrink-0 mt-0.5">{displayDigits(i + 1, lang)}</span>
          <span className="text-sm text-foreground/80 leading-relaxed">{item}</span>
        </div>
      ))}
    </div>
  );
}

/** Bullet list */
function BulletList({ items }: { items: string[] }) {
  return (
    <div className="space-y-2">
      {items.map((item, i) => (
        <div key={i} className="flex gap-2.5 items-start">
          <span className="w-1.5 h-1.5 rounded-full bg-primary shrink-0 mt-2" />
          <span className="text-sm text-foreground/80 leading-relaxed">{item}</span>
        </div>
      ))}
    </div>
  );
}

export default function VerseExplanationDrawer({
  introOnly,
  open,
  onClose,
  bookName,
  chapter,
  verse,
  isRtl,
  title,
  loadingLabel,
  closeLabel,
  loading,
  explanation,
}: VerseExplanationDrawerProps) {
  const { lang } = useLanguage();
  // Parse structured fields
  const wordStudies = parseJsonList<ExplanationWordStudy>(explanation?.wordStudies).filter(Boolean);
  const practicalApps = explanation?.practicalApps?.map(row => row.applicationText).filter(Boolean)
    ?? parseJsonList(explanation?.practicalApplications);
  const keyThemes = explanation?.themes?.map(row => row.themeName).filter(Boolean)
    ?? parseJsonList(explanation?.keyThemes);
  const author = explanation?.studyMetadata?.backgroundAuthor ?? explanation?.backgroundAuthor;
  const book = explanation?.studyMetadata?.backgroundBook ?? explanation?.backgroundBook;
  const context = explanation?.studyMetadata?.backgroundContext ?? explanation?.backgroundContext;
  const introduction = explanation?.studyMetadata?.introduction || explanation?.verseIntroduction;
  const background = (author || book || context) && (
    <Section icon={Layers} label={tt("Background")}>
      {([
        [Feather, tt("Author"), author],
        [BookOpen, tt("Book"), book],
        [ScrollText, tt("Context"), context],
      ] as const).map(([Icon, label, text]) => text && (
        <div key={label} className="mt-4">
          <h5 className="mb-1 flex items-center gap-2 text-sm font-bold"><Icon className="size-4 text-primary" />{label}</h5>
          <p className="text-sm leading-relaxed text-foreground/80">{text}</p>
        </div>
      ))}
    </Section>
  );
  const crossRefs = parseJsonList(explanation?.crossReferences).filter(Boolean).map(reference =>
    typeof reference === "string" ? reference : [
      `${tt(reference.bookName)} ${displayDigits(explanationReferenceLabel(reference), lang)}`,
      reference.referenceText,
      reference.commentary,
    ].filter(Boolean).join(" — "),
  );
  const takeaways = parseJsonList(explanation?.takeaways);

  return (
    <Sheet open={open} onOpenChange={(nextOpen) => { if (!nextOpen) onClose(); }}>
      <SheetContent side={isRtl ? "left" : "right"} className="w-full sm:max-w-[420px] p-0 gap-0 flex flex-col">
        {/* Header */}
        <SheetHeader className="shrink-0 px-5 py-4 pe-12 border-b border-border text-start">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center">
              <BookOpen className="w-4 h-4 text-primary" />
            </div>
            <div>
              <SheetTitle className="text-sm font-bold text-foreground">{introOnly ? tt("Intro") : title}</SheetTitle>
              <SheetDescription className="text-[11px] text-muted-foreground">{bookName} {displayDigits(`${chapter}:${verse}`, lang)}</SheetDescription>
            </div>
          </div>
        </SheetHeader>
        {/* Content */}
        <div className="flex-1 overflow-y-auto px-5 py-5 space-y-6">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-16 gap-3">
              <Loader2 className="w-6 h-6 animate-spin text-primary" />
              <p className="text-xs text-muted-foreground">{loadingLabel}</p>
            </div>
          ) : introOnly ? (
            <>
              {introduction && <Section icon={ScrollText} label={tt("Verse Introduction")}>
                <p className="text-sm leading-relaxed text-foreground/80">{introduction}</p>
              </Section>}
              {background}
              {!introduction && !background && <p className="text-sm text-muted-foreground">{tt("No introduction available for this verse.")}</p>}
            </>
          ) : !explanation ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <BookOpen className="w-8 h-8 text-muted-foreground/30 mb-3" />
              <p className="text-sm text-muted-foreground">{tt("No explanation available for this verse.")}</p>
            </div>
          ) : (
            <>
              {/* Verse Introduction */}
              {explanation.generation && explanation.verseText && (
                <div>
                  <p className="text-xs text-muted-foreground mb-2">{explanation.bibleVersion} · {tt("Generated study")}</p>
                  <blockquote className="whitespace-pre-wrap border-s-2 border-primary/50 ps-3 font-serif" translate="no">
                    {explanation.verseText}
                  </blockquote>
                </div>
              )}
              {introduction && (
                <Section icon={ScrollText} label={tt("Verse Introduction")}>
                  <p className="text-sm text-foreground/80 leading-relaxed">{introduction}</p>
                </Section>
              )}
              {/* Explanation */}
              {explanation.explanation && (
                <Section icon={Lightbulb} label={title}>
                  <p className="text-sm text-foreground/80 leading-relaxed whitespace-pre-wrap">{explanation.explanation}</p>
                </Section>
              )}
              {/* Application */}
              {explanation.application && (
                <Section icon={RefreshCcw} label={tt("Application")}>
                  <p className="text-sm text-foreground/80 leading-relaxed">{explanation.application}</p>
                </Section>
              )}
              {/* Background */}
              {background}
              {/* Strong's Word Study */}
              {wordStudies.length > 0 && (
                <Section icon={GraduationCap} label={tt("Word Study")}>
                  <div className="space-y-3">
                    {wordStudies.map((ws, i) => {
                      const strongs = studyStrongsText({ ...ws });
                      const definition = ws.customDefinition || ws.definition;
                      return (
                        <div key={i} className="p-3 rounded-lg bg-muted/30 border border-border/50">
                          {ws.alignment === "related" && <SubLabel label={tt("Related term")} />}
                          <div className="flex items-center gap-2 mb-1">
                            <span dir="auto" translate={ws.displaySurfaceText ? "no" : undefined} className="text-sm font-bold text-foreground">{wordStudyLabel(ws)}</span>
                            {strongs && <span translate="no" dir="ltr" className="text-[10px] font-mono text-primary bg-primary/10 px-1.5 py-0.5 rounded">{strongs}</span>}
                          </div>
                          {definition && <p className="text-xs text-muted-foreground leading-relaxed">{definition}</p>}
                        </div>
                      );
                    })}
                  </div>
                </Section>
              )}
              {/* Practical Applications */}
              {practicalApps.length > 0 && (
                <Section icon={ListChecks} label={`${practicalApps.length} Practical Applications`}>
                  <NumberedList items={practicalApps} />
                </Section>
              )}
              {/* Insights and Cross References */}
              {(keyThemes.length > 0 || crossRefs.length > 0) && (
                <Section icon={Sparkles} label={tt("Insights & Cross References")}>
                  {keyThemes.length > 0 && <><SubLabel label={tt("Key Themes")} /><BulletList items={keyThemes} /></>}
                  {crossRefs.length > 0 && <><SubLabel label={tt("Cross References")} /><BulletList items={crossRefs} /></>}
                </Section>
              )}
              {/* Learn More */}
              {explanation.learnMore && (
                <Section icon={BookMarked} label={tt("Learn More")}>
                  <details className="group">
                    <summary className="flex items-center gap-1.5 text-xs font-semibold text-primary cursor-pointer hover:text-primary/80 transition-colors list-none">
                      <ChevronRight className="w-3.5 h-3.5 transition-transform group-open:rotate-90" />{tt("Expand additional context")}</summary>
                    <div className="mt-3 text-sm text-foreground/75 leading-relaxed whitespace-pre-wrap pl-5">
                      {explanation.learnMore}
                    </div>
                  </details>
                </Section>
              )}
              {/* Final Thoughts */}
              {explanation.finalThoughts && (
                <Section icon={BookMarked} label={tt("Final Thoughts")}>
                  <p className="text-sm text-foreground/80 leading-relaxed">{explanation.finalThoughts}</p>
                </Section>
              )}
              {/* Takeaways */}
              {takeaways.length > 0 && (
                <Section icon={Sparkles} label={`${takeaways.length} Takeaways`}>
                  <NumberedList items={takeaways} />
                </Section>
              )}
            </>
          )}
        </div>
        {/* Footer */}
        <div className="shrink-0 px-5 py-3 border-t border-border bg-muted/20">
          <SheetClose asChild>
            <button type="button" className="w-full py-2.5 rounded-xl bg-muted text-xs font-semibold text-muted-foreground hover:bg-muted/80 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{closeLabel}</button>
          </SheetClose>
        </div>
      </SheetContent>
    </Sheet>
  );
}
