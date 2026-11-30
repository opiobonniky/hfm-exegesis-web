import { useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  BookText,
  Check,
  ChevronDown,
  ChevronUp,
  Ear,
  Eye,
  Heart,
  HelpCircle,
  Loader2,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { tt } from "@/components/languages/hardcodedTranslate";
import type { OnboardingPageModel } from "../hooks/useOnboarding";
import {
  DEPTH_LABELS,
  FREQUENCY_LABELS,
  PATHWAY_LABELS,
  WEEKDAY_LABELS,
  type StudyDepth,
  type StudyFrequency,
  type StudyPathway,
} from "../types";
import { getReminderDays } from "../services/onboardingService";
import { CustomPassagePicker } from "./CustomPassagePicker";

const methodSteps = [
  { key: "look", label: "Look", icon: Eye, text: "Notice words, details, patterns, and questions in the passage." },
  { key: "listen", label: "Listen", icon: Ear, text: "Hear the complete passage and compare available wording." },
  { key: "learn", label: "Learn", icon: BookText, text: "Understand the passage through its literary and historical context." },
  { key: "abide", label: "Abide", icon: Heart, text: "Reread a truth slowly and respond with prayerful reflection." },
  { key: "apply", label: "Apply", icon: Sparkles, text: "Choose a faithful response and revisit it later." },
];

const depthDescriptions: Record<StudyDepth, string> = {
  brief: "Keep optional guidance concise.",
  standard: "Show the regular study resources.",
  deeper: "Make more optional context and prompts visible.",
};

const dayOrder = [1, 2, 3, 4, 5, 6, 0];

const formatTime = (minutes: number) =>
  `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;

const parseTime = (value: string) => {
  const [hours, minutes] = value.split(":").map(Number);
  if (!Number.isInteger(hours) || !Number.isInteger(minutes)) return null;
  if (hours < 0 || hours > 23 || minutes < 0 || minutes > 59) return null;
  return hours * 60 + minutes;
};

export function LabSetupSteps({ model }: { model: OnboardingPageModel }) {
  const { data: p, actions: a } = model;
  const [helpOpen, setHelpOpen] = useState(false);
  const [customOpen, setCustomOpen] = useState(false);

  if (p.state.currentScreen === "method") {
    return (
      <div className="space-y-5">
        <ol className="divide-y divide-border border-y border-border">
          {methodSteps.map(({ key, label, icon: Icon, text }, index) => (
            <li key={key} className="flex items-start gap-3 py-4">
              <span className="flex size-10 shrink-0 items-center justify-center bg-primary/10 text-primary">
                <Icon className="size-5" />
              </span>
              <div>
                <p className="font-semibold">
                  {index + 1}. {tt(label)}
                </p>
                <p className="mt-1 text-sm leading-6 text-muted-foreground">{tt(text)}</p>
              </div>
            </li>
          ))}
        </ol>
        <Button type="button" onClick={() => a.goToScreen("pathway")} className="min-h-12 w-full gap-2 rounded-xl">
          {tt("Choose where I start")}
          <ArrowRight className="size-4 rtl:rotate-180" />
        </Button>
      </div>
    );
  }

  if (p.state.currentScreen === "pathway") {
    const pathways = Object.keys(PATHWAY_LABELS) as StudyPathway[];
    return (
      <div className="space-y-5">
        <div className="grid gap-3 sm:grid-cols-2">
          {pathways.map((pathway) => {
            const ready = p.studies.some((study) => study.pathway === pathway);
            const selected = p.state.pathway === pathway;
            return (
              <button
                key={pathway}
                type="button"
                onClick={() => a.choosePathway(pathway)}
                aria-pressed={selected}
                className="onboarding-choice p-4 text-start transition-colors"
              >
                <span className="flex items-center justify-between gap-2">
                  <span className="font-semibold">{tt(PATHWAY_LABELS[pathway].title)}</span>
                  {selected ? (
                    <Check className="size-4 text-primary" />
                  ) : ready ? (
                    <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-emerald-600 dark:text-emerald-400">
                      {tt("Ready")}
                    </span>
                  ) : null}
                </span>
                <span className="mt-2 block text-sm leading-6 text-muted-foreground">
                  {tt(PATHWAY_LABELS[pathway].description)}
                </span>
              </button>
            );
          })}
        </div>
        <button
          type="button"
          aria-expanded={helpOpen}
          onClick={() => setHelpOpen((value) => !value)}
          className="inline-flex items-center gap-2 text-sm font-semibold text-primary"
        >
          <HelpCircle className="size-4" />
          {tt("Help me choose")}
          {helpOpen ? <ChevronUp className="size-4" /> : <ChevronDown className="size-4" />}
        </button>
        {helpOpen && (
          <div className="space-y-3 border-s-2 border-primary ps-4 text-sm">
            <h2 className="font-bold">{tt("Find the right way to start")}</h2>
            <p>{tt("Every pathway uses the same five Lab steps: Look, Listen, Learn, Abide, and Apply. Your pathway helps decide which passage you’ll study first and how the passages that follow are connected.")}</p>
            <p><strong>{tt("Not sure where to begin?")}</strong> {tt("Try Book by Book. Start with John 1:1–18 and see how the opening passage sets up the rest of the Gospel.")}</p>
            <h3 className="font-semibold">{tt("Compare the four pathways")}</h3>
            <p><strong>{tt("Reading Plan")}:</strong> {tt("Building a regular Bible reading habit with a schedule to follow.")}</p>
            <p><strong>{tt("Book by Book")}:</strong> {tt("Understanding the message of one Bible book in its own context.")}</p>
            <p><strong>{tt("Topical Study")}:</strong> {tt("Exploring a theme or question that matters to you right now.")}</p>
            <p><strong>{tt("Bible Survey")}:</strong> {tt("Seeing the Bible’s big picture and learning how its books fit together.")}</p>
          </div>
        )}
        <div className="flex gap-3">
          <Button type="button" variant="outline" onClick={() => a.goToScreen("method")} className="min-h-12 rounded-xl">
            <ArrowLeft className="me-2 size-4 rtl:rotate-180" />
            {tt("Back")}
          </Button>
          <Button
            type="button"
            disabled={!p.state.pathway}
            onClick={() => a.goToScreen("study")}
            className="min-h-12 flex-1 gap-2 rounded-xl"
          >
            {tt("Continue to studies")}
            <ArrowRight className="size-4 rtl:rotate-180" />
          </Button>
        </div>
      </div>
    );
  }

  if (p.state.currentScreen === "study") {
    const pathwayStudies = p.studies.filter((study) => study.pathway === p.state.pathway);
    return (
      <div className="space-y-5">
        {pathwayStudies.length ? (
          <div className="grid gap-3">
            {pathwayStudies.map((study) => {
              const selected = p.state.studyId === study.id;
              return (
                <button
                  key={study.id}
                  type="button"
                  onClick={() => a.chooseStudy(study.id)}
                  aria-pressed={selected}
                  className="onboarding-choice p-4 text-start transition-colors"
                >
                  <span className="flex items-start justify-between gap-3">
                    <span className="font-semibold">{tt(study.title)}</span>
                    {selected && <span className="flex items-center gap-1 text-xs font-bold text-primary"><Check className="size-4 shrink-0" />{tt("Selected")}</span>}
                  </span>
                  {study.purpose && (
                    <span className="mt-2 block text-sm leading-6 text-muted-foreground">
                      <span className="block text-[10px] font-bold tracking-wider text-primary">{tt("WHAT THIS STUDY HELPS YOU EXPLORE")}</span>
                      {tt(study.purpose)}
                    </span>
                  )}
                  {study.scope && (
                    <span className="mt-1 block text-sm text-muted-foreground">
                      <span className="block text-[10px] font-bold tracking-wider text-primary">{tt("SCOPE")}</span>
                      {tt(study.scope)}
                    </span>
                  )}
                  <span className="mt-3 inline-flex items-center gap-2 rounded-lg bg-muted px-2.5 py-1 text-xs font-medium">
                    <BookOpen className="size-3.5" />
                    <span className="font-bold">{tt("FIRST PASSAGE")}</span>
                    {study.firstPassage.reference || `${study.firstPassage.bookName} ${study.firstPassage.chapter}:${study.firstPassage.verseStart}`}
                  </span>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="border-b border-border py-4 text-sm text-muted-foreground">
            {tt("No guided studies are available for this pathway yet. You can still choose your own passage.")}
          </div>
        )}
        {customOpen ? (
          <CustomPassagePicker
            initialPassage={p.state.customPassage}
            onCancel={() => setCustomOpen(false)}
            onConfirm={(passage) => {
              setCustomOpen(false);
              a.chooseCustomPassage(passage);
            }}
          />
        ) : (
          <button
            type="button"
            onClick={() => setCustomOpen(true)}
            className="w-full border-b border-border p-4 text-start text-sm font-semibold text-primary hover:bg-primary/5"
          >
            {tt(p.state.customPassage ? "Edit your passage" : "Choose your own passage")}
          </button>
        )}
        {p.state.customPassage && (
          <p className="rounded-xl bg-primary/5 p-3 text-sm">
            {tt("Selected")}: <strong>{p.state.customPassage.reference}</strong>
          </p>
        )}
        <div className="flex gap-3">
          <Button type="button" variant="outline" onClick={() => a.goToScreen("pathway")} className="min-h-12 rounded-xl">
            <ArrowLeft className="me-2 size-4 rtl:rotate-180" />
            {tt("Back")}
          </Button>
          <Button
            type="button"
            disabled={!p.selectedPassage}
            onClick={() => a.goToScreen("rhythm")}
            className="min-h-12 flex-1 gap-2 rounded-xl"
          >
            {tt("Choose this study")}
            <ArrowRight className="size-4 rtl:rotate-180" />
          </Button>
        </div>
      </div>
    );
  }

  const effectiveDays = getReminderDays({
    days: p.state.reminderDays,
    frequency: p.state.frequency,
  });
  return (
    <div className="space-y-5">
      <div className="border-s-4 border-primary bg-primary/10 p-4 text-sm">
        <p className="text-[11px] font-bold tracking-wider text-primary">{tt("YOUR FIRST STUDY")}</p>
        <p className="mt-2 text-base font-bold">{tt(p.selectedStudy?.title || "Custom Bible study")}</p>
        <p className="mt-1 text-muted-foreground">{p.selectedPassage?.reference}</p>
        <p className="mt-1 text-muted-foreground">
          {p.selectedStudy && `${tt(PATHWAY_LABELS[p.selectedStudy.pathway].title)} · `}
          {tt(FREQUENCY_LABELS[p.state.frequency])} · {tt(DEPTH_LABELS[p.state.depth])}
        </p>
      </div>

      <fieldset>
        <legend className="mb-2 text-xs font-bold tracking-wider text-primary">{tt("HOW OFTEN WILL YOU STUDY?")}</legend>
        <div className="grid gap-2 sm:grid-cols-2">
          {(Object.keys(FREQUENCY_LABELS) as StudyFrequency[]).map((frequency) => (
            <button
              key={frequency}
              type="button"
              onClick={() => a.setFrequency(frequency)}
              aria-pressed={p.state.frequency === frequency}
              className="onboarding-choice px-3 py-3 text-start text-sm font-medium"
            >
              {tt(FREQUENCY_LABELS[frequency])}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="mb-2 text-xs font-bold tracking-wider text-primary">{tt("HOW MUCH OPTIONAL GUIDANCE?")}</legend>
        <div className="grid gap-2 sm:grid-cols-3">
          {(Object.keys(DEPTH_LABELS) as StudyDepth[]).map((depth) => (
            <button
              key={depth}
              type="button"
              onClick={() => a.setDepth(depth)}
              aria-pressed={p.state.depth === depth}
              className="onboarding-choice px-3 py-3 text-start text-sm font-bold"
            >
              {tt(DEPTH_LABELS[depth])}
              <span className="mt-1 block text-xs font-normal text-muted-foreground">{tt(depthDescriptions[depth])}</span>
            </button>
          ))}
        </div>
      </fieldset>

      <section className="border-y border-border py-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="mb-1 text-[10px] font-bold tracking-wider text-primary">{tt("OPTIONAL · NOTIFICATIONS")}</p>
            <h3 className="text-sm font-semibold">{tt("Study reminders")}</h3>
            <p className="mt-1 text-xs text-muted-foreground">
              {tt("Save your preferred days and time on this browser. Scheduled study notifications are not available on web yet.")}
            </p>
          </div>
          <label className="flex items-center gap-2 text-xs font-medium">
            <input
              type="checkbox"
              checked={!p.state.remindersSkipped}
              onChange={(event) => a.setRemindersSkipped(!event.target.checked)}
              className="size-4 accent-primary"
            />
            {tt("Remind me on this device")}
          </label>
        </div>
        {!p.state.remindersSkipped && (
          <>
            <div className="mt-4 flex flex-wrap gap-2">
              {dayOrder.map((day) => {
                const active = effectiveDays.includes(day);
                return (
                  <button
                    key={day}
                    type="button"
                    aria-pressed={active}
                    onClick={() =>
                      a.setReminderDays(
                        active
                          ? effectiveDays.filter((value) => value !== day)
                          : [...effectiveDays, day],
                      )
                    }
                    className={`size-9 rounded-full text-xs font-semibold ${
                      active ? "bg-primary text-primary-foreground" : "border bg-background text-muted-foreground"
                    }`}
                  >
                    {tt(WEEKDAY_LABELS[day])}
                  </button>
                );
              })}
            </div>
            <label className="mt-4 flex flex-wrap items-center gap-3 text-sm font-medium">
              {tt("Reminder time")}
              <input
                type="time"
                value={formatTime(p.state.reminderMinutes)}
                onChange={(event) => {
                  const minutes = parseTime(event.target.value);
                  if (minutes != null) a.setReminderMinutes(minutes);
                }}
                className="h-10 rounded-xl border bg-card px-3"
              />
            </label>
            <button
              type="button"
              onClick={() => void a.enableReminders()}
              className="mt-3 text-xs font-semibold text-primary underline underline-offset-4"
            >
              {tt("Enable browser notifications")}
            </button>
          </>
        )}
      </section>

      {p.notice && <p className="rounded-xl bg-muted p-3 text-sm text-muted-foreground">{tt(p.notice)}</p>}
      {p.error && (
        <p role="alert" className="rounded-xl bg-destructive/10 p-3 text-sm text-destructive">
          {tt(p.error)}
        </p>
      )}

      <Button
        type="button"
        disabled={!p.selectedPassage || p.busy || !p.isSignedIn}
        onClick={() => void a.beginFirstStudy()}
        className="min-h-12 w-full gap-2 rounded-xl"
      >
        {p.busy ? <Loader2 className="size-4 animate-spin" /> : null}
        {tt("Begin my first study")}
        <ArrowRight className="size-4 rtl:rotate-180" />
      </Button>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button type="button" variant="outline" onClick={() => a.goToScreen("study")} className="min-h-11 rounded-xl">
          <ArrowLeft className="me-2 size-4 rtl:rotate-180" />
          {tt("Back")}
        </Button>
        <button
          type="button"
          disabled={p.busy}
          onClick={() => void a.deferLabSetup()}
          className="text-sm font-medium text-muted-foreground underline underline-offset-4 hover:text-primary"
        >
          {tt("Not now")}
        </button>
      </div>
    </div>
  );
}
