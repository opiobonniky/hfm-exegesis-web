import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { tt } from "@/components/languages/hardcodedTranslate";
import { useLanguage } from "@/components/languages/languageProvider";
import { LANDING_STUDY_STEPS } from "@/features/Auth/constants/landing";
import { StudySteps } from "@/features/Auth/components/landing/StudySteps";

export function DashboardStudyApproach() {
  const { isRtl } = useLanguage();
  const title = tt("Study Approach");

  return (
    <section aria-label={title}>
      <div className="rounded-2xl border border-[#d8d2c4] bg-[#faf8f2] p-2.5 [@container(min-width:48rem)]:hidden dark:border-white/10 dark:bg-[#111b24]">
        <h2 className="mb-2 px-1 text-sm font-semibold leading-tight">{title}</h2>
        <Tabs defaultValue="0" dir={isRtl ? "rtl" : "ltr"}>
          <TabsList aria-label={title} className="grid h-auto w-full grid-cols-5 items-stretch gap-1 rounded-xl bg-muted/60 p-1">
            {LANDING_STUDY_STEPS.map((step, index) => (
              <TabsTrigger key={step.title} value={String(index)} className="min-h-11 min-w-0 flex-col gap-1 whitespace-normal break-words rounded-lg px-0.5 py-1 text-center text-xs font-semibold leading-tight [overflow-wrap:anywhere] data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                <step.icon aria-hidden="true" className="size-4 shrink-0" />
                {step.title}
              </TabsTrigger>
            ))}
          </TabsList>
          {LANDING_STUDY_STEPS.map((step, index) => (
            <TabsContent key={step.title} value={String(index)} className="mt-2 rounded-md px-1 text-sm leading-5 text-muted-foreground [overflow-wrap:anywhere]">
              {step.description}
            </TabsContent>
          ))}
        </Tabs>
      </div>
      <StudySteps compact steps={LANDING_STUDY_STEPS} className="hidden grid-cols-5 gap-3 [@container(min-width:48rem)]:grid" />
    </section>
  );
}
