import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import projectLogo from "@/assets/logos/exegesis_bg_rm-B.webp";
import { BookOpen, CalendarDays, Compass, Heart, Lightbulb } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { routes } from "@/components/Routes/routes";
import { useLanguage } from "@/components/languages/languageProvider";
import { AuthLanguagePicker } from "@/features/Auth/components/AuthLanguagePicker";
import { tt } from "@/components/languages/hardcodedTranslate";
import { sendPostRequest } from "@/services/api";
import { activeBible, selectBible } from "@/services/activeBible";
import { bibleApi, type Translation } from "@/services/bibleApi";
import { enableWebPush } from "@/services/pushService";
import { MAX_CHAPTERS } from "@/features/Lab/constants";
import type { OnboardingPageModel } from "../hooks/useOnboarding";
import { accountDraftKey, completeOnboarding, normalizeReminderDays, syncOnboardingCompletion } from "../services/onboardingService";
import { saveLastPassage } from "@/features/Bible/utils/openLastPassage";
import { WEEKDAY_LABELS } from "../types";
import { methodSteps } from "./LabSetupSteps";
import "./readerJourney.css";

const paths = [
  { id: "read", title: "Read on my own", hint: "Read at your own pace. Your place is saved automatically.", Icon: BookOpen },
  { id: "plan", title: "Follow a reading plan", hint: "Choose a guided schedule through Scripture.", Icon: CalendarDays },
  { id: "lab", title: "Enter the Exegesis Lab", hint: "Study one passage with five guided steps.", Icon: Compass },
] as const;
type Path = typeof paths[number]["id"];
type Draft = {
  step: number; path: Path; translation: string; book: string; chapter: number; start: number; end: number;
  days: number[]; time: string; startDate: string; planId: string; readingsPerDay: number; existingStart?: string;
};
type Plan = { planId: string; totalDays: number; title: string; description: string; userIsCompleted: boolean; userStartDate?: string };
type Result = { userId: string; id?: string; path?: Path; assignment?: { planId: string; day: number; startDate?: string } };
const allDays = [1, 2, 3, 4, 5, 6, 0];
function dateString(offset = 0, d = new Date()) {
  d.setDate(d.getDate() + offset);
  return new Date(+d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}
function restore(key: string): Draft {
  const fresh: Draft = { step: 1, path: "read", translation: activeBible(), book: "John", chapter: 1, start: 1,
    end: 5, days: allDays, time: "19:00", startDate: dateString(), planId: "", readingsPerDay: 1 };
  try {
    const d: Draft = JSON.parse(localStorage.getItem(key) || "null");
    if (!d || !paths.some(p => p.id === d.path) || ![1,2,3,4,5].includes(d.step) ||
        typeof d.book !== "string" || !Object.prototype.hasOwnProperty.call(MAX_CHAPTERS, d.book) ||
        !Number.isInteger(d.chapter) || !(d.chapter > 0 && d.chapter <= MAX_CHAPTERS[d.book]) ||
        typeof d.translation !== "string" || !/^[\w.-]{1,100}$/.test(d.translation) ||
        ![d.start, d.end].every(n => Number.isInteger(n) && n >= 1 && n <= 176) || d.end < d.start ||
        typeof d.planId !== "string" || ![1,2,3].includes(d.readingsPerDay) ||
        (d.path === "plan" && d.step > 3 && !d.planId) || (d.path === "read" && d.step === 4) ||
        (d.existingStart && (typeof d.existingStart !== "string" || !Number.isFinite(Date.parse(d.existingStart)))) ||
        !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(d.time) || !normalizeReminderDays(d.days).length) return fresh;
    return { ...d, days: normalizeReminderDays(d.days).slice(0, d.path === "lab" ? 3 : 7),
      startDate: /^\d{4}-\d{2}-\d{2}$/.test(d.startDate) && d.startDate >= dateString() && d.startDate <= dateString(30) ? d.startDate : dateString() };
  } catch { return fresh; }
}

export function ReaderJourney({ model }: { model: OnboardingPageModel }) {
  const { userInfo } = useAuth();
  const languageContext = useLanguage() as Partial<ReturnType<typeof useLanguage>>;
  const { isRtl } = languageContext;
  const language = languageContext.lang && languageContext.setLanguage ? {
    currentLang: languageContext.lang, langLoading: !!languageContext.isLoading,
    onLanguageChange: languageContext.setLanguage,
    labels: languageContext.t?.languageGroups ?? {},
  } : undefined;
  const navigate = useNavigate();
  const key = `${accountDraftKey(userInfo!.id!)}:journey`;
  const [draft, setDraft] = useState(() => restore(key));
  const [versions, setVersions] = useState<Translation[]>([]);
  const [verses, setVerses] = useState<number[]>([]);
  const [plans, setPlans] = useState<Plan[]>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [locked, setLocked] = useState(false);
  const [retry, setRetry] = useState(0);
  const live = useRef(true);
  const { step, path, translation, book, chapter, start, end, days, time, startDate, planId, readingsPerDay } = draft;
  const lab = path === "lab";
  const plan = path === "plan";
  function change(patch: Partial<Draft>) {
    const next = { ...draft, ...patch };
    setError("");
    setDraft(next);
    try { localStorage.setItem(key, JSON.stringify(next)); } catch { setError("Could not save your setup."); }
  }
  useEffect(() => {
    live.current = true;
    return () => { live.current = false; };
  }, []);
  useEffect(() => {
    if (step !== 3) return;
    let active = true;
    const fail = () => { if (active) setError("Could not load this selection. Please try again."); };
    if (plan) {
      setLocked(false);
      setPlans(undefined);
      sendPostRequest<{ plans: Plan[] }>("reading-plans", "get-all", { pageSize: 50 }).then(res => {
        if (!active) return;
        if (res.returnCode !== 200 || !res.returnData) {
          const gated = res.returnCode === 403 || res.returnCode === 402;
          setLocked(gated);
          setError(res.returnMessage || (gated ? "Reading plans require a Sower subscription." : "Could not load this selection. Please try again."));
          return;
        }
        setPlans(res.returnData.plans.filter(p => !p.userIsCompleted));
      }).catch(fail);
    } else {
      if (!versions.length) bibleApi.getTranslations().then(rows => { if (active) setVersions(rows); }).catch(fail);
      setVerses([]);
      bibleApi.getVerses(translation, book, chapter).then(data => {
        if (!active) return;
        const numbers = data.verses.map(v => Number(v.verseNumber));
        if (!numbers.length) return fail();
        setVerses(numbers);
      }).catch(fail);
    }
    return () => { active = false; };
  }, [book, chapter, plan, step, translation, versions.length, retry]);
  async function finish(enable: boolean) {
    if (!userInfo?.id || busy) return;
    setBusy(true);
    setError("");
    try {
      if (enable) {
        const permission = await enableWebPush();
        if (!permission.enabled) {
          setError(permission.reason || "Notifications are unavailable. Continue without notifications.");
          return;
        }
      }
      if (!live.current) return;
      const [hour, minute] = time.split(":").map(Number);
      const reminder = enable ? hour * 60 + minute : null;
      const setup = { translation, days, reminder, dailyVerse: null, encouragement: null, readingsPerDay };
      const result = await sendPostRequest<Result>(plan ? "reading-plans" : "exegesis", path === "read" ? "setup-reading" : "start", {
        expectedUserId: userInfo.id, setup,
        ...(plan ? { planId, startDate: draft.existingStart || new Date(`${startDate}T00:00`).toISOString() }
          : { bookName: book, chapter, verseStart: start }),
        ...(lab && { verseEnd: end, createNew: true, completeLabSetup: true }),
      }, { authorizationToken: userInfo.token });
      if (!live.current) return;
      if (result.returnCode === 409 && await syncOnboardingCompletion(userInfo)) {
        if (live.current) navigate(routes.userDashboard.path, { replace: true });
        return;
      }
      const data = result.returnData;
      if (result.returnCode !== 200 || data?.userId !== userInfo.id || (lab ? !data.id : data.path !== path) ||
          (plan && (data.assignment?.planId !== planId || !Number.isInteger(data.assignment.day) || data.assignment.day < 1))) {
        setError(result.returnMessage || "Could not save your setup.");
        return;
      }
      selectBible(translation);
      if (path === "read") saveLastPassage(userInfo.id, { book, chapter, verse: start });
      completeOnboarding(model.data.state, data.id ?? null, userInfo, path === "lab" ? undefined : path);
      try {
        localStorage.removeItem(key);
        if (enable) {
          const enrolled = data.assignment?.startDate || draft.existingStart;
          const firstDate = plan ? (enrolled ? dateString(0, new Date(enrolled)) : startDate) : dateString();
          localStorage.setItem(`${key}:alarm`, JSON.stringify({ days, time, path, startDate: firstDate }));
        } else localStorage.removeItem(`${key}:alarm`);
      } catch { /* The server already recorded completion. */ }
      if (lab) navigate(routes.labFlow.path, { replace: true, state: { sessionId: data.id, book, chapter: String(chapter),
        verseStart: String(start), verseEnd: String(end), stage: "look" } });
      else if (plan) navigate(routes.dailyReading.path, { replace: true, state: { planId, day: data.assignment!.day } });
      else navigate(routes.bibleReader.path, { replace: true, state: { book, chapter, verse: start, translation } });
    } catch { setError("Could not save your setup. Please try again."); }
    finally { setBusy(false); }
  }
  const dayPicker = <section><p>{tt(lab ? "Study days (choose up to three)" : "Reading days")}</p>
    <div className="flex flex-wrap gap-2">{allDays.map(d => {
      const selected = days.includes(d);
      return <button key={d} aria-pressed={selected} disabled={selected ? days.length === 1 : lab && days.length === 3}
        onClick={() => change({ days: allDays.filter(n => n === d ? !selected : days.includes(n)) })}>{tt(WEEKDAY_LABELS[d])}</button>;
    })}</div></section>;
  const valid = verses.includes(start) && (!lab || (verses.includes(end) && end >= start));
  const options = (ns: number[]) => ns.map(n => <option key={n}>{n}</option>);
  return <main className="reader-journey" dir={isRtl ? "rtl" : "ltr"}>
    <fieldset disabled={busy || model.data.busy}>
      <header><img src={projectLogo} alt="" />
        <div className="min-w-0 flex-1"><strong>Exegesis Project</strong><p>{tt("Scripture. Understanding. Daily life.")}</p></div>
        {language && <AuthLanguagePicker {...language} compact />}</header>
      <div className="flex gap-1" role="progressbar" aria-label={tt("Getting started")} aria-valuenow={step} aria-valuemin={1} aria-valuemax={5}>
        {[1,2,3,4,5].map(n => <i key={n} className={`h-1 flex-1 rounded ${n <= step ? "bg-primary" : "bg-border"}`} />)}
      </div>
      <div className="flex items-center justify-between">
        {step > 1 && <button className="link" onClick={() => change({ step: step === 5 && path === "read" ? 3 : step - 1 })}>{tt("Back")}</button>}
        <small>{tt("Getting started")} · {step} / 5</small>
      </div>
      {step === 1 && <>
        <h1>{tt("Welcome to Exegesis")}{userInfo?.firstName && `, ${userInfo.firstName}`}.</h1>
        <p>{tt("Grow in the Word, one passage at a time.")}</p>
        {[BookOpen, Lightbulb, Heart].map((Icon, i) => <section key={i} className="flex items-center gap-5">
          <Icon /><b>{tt(["Read Scripture", "Understand its meaning", "Live what you learn"][i])}</b></section>)}
        <button className="primary" onClick={() => change({ step: 2 })}>{tt("Choose My Starting Point")}</button>
      </>}
      {step === 2 && <>
        <h1>{tt("How would you like to begin?")}</h1>
        {paths.map(({ id, title, hint, Icon }) => <button className="flex items-center gap-5 text-start" key={id}
          onClick={() => change({ path: id, step: 3, days: path === id ? days : id === "lab" ? [1,3,5] : allDays })}>
          <Icon className="shrink-0" /><div><b>{tt(title)}</b><p>{tt(hint)}</p></div></button>)}
        <p>{tt("You can switch paths anytime.")}</p>
      </>}
      {step === 3 && (plan ? <>
        <h1>{tt("Choose a reading plan")}</h1>
        {!plans && !error && <p>{tt("Loading…")}</p>}
        {plans?.length === 0 && <p>{tt("No active reading plans are available.")}</p>}
        {plans?.map(p => <button key={p.planId} aria-pressed={planId === p.planId} className="text-start" onClick={() => change({ planId: p.planId, existingStart: p.userStartDate || undefined })}>
          <b>{p.title}</b> · {p.totalDays} {tt("days")}<p>{p.description}</p></button>)}
        {locked && <button onClick={() => navigate(routes.sower.path)}>{tt("View subscriptions")}</button>}
        <button className="primary" disabled={!plans?.some(p => p.planId === planId)} onClick={() => change({ step: 4, existingStart: plans?.find(p => p.planId === planId)?.userStartDate || undefined })}>{tt("Choose This Plan")}</button>
      </> : <>
        <h1>{tt(lab ? "What would you like to study?" : "Where shall we start?")}</h1>
        <section>
          <label>{tt("Translation")}<select value={translation} onChange={e => change({ translation: e.target.value, start: 1, end: 1 })}>
            {!versions.some(v => v.id === translation) && <option>{translation}</option>}
            {versions.map(v => <option key={v.id} value={v.id}>{v.name}</option>)}</select></label>
          <label>{tt("Book")}<select value={book} onChange={e => change({ book: e.target.value, chapter: 1, start: 1, end: 1 })}>
            {Object.keys(MAX_CHAPTERS).map(b => <option value={b} key={b}>{tt(b)}</option>)}</select></label>
          <label>{tt("Chapter")}<select value={chapter} onChange={e => change({ chapter: Number(e.target.value), start: 1, end: 1 })}>
            {options(Array.from({ length: MAX_CHAPTERS[book] }, (_, i) => i + 1))}</select></label>
          <label>{tt("Starting verse")}<select value={start} onChange={e => change({ start: +e.target.value, end: Math.max(+e.target.value, end) })}>{options(verses)}</select></label>
          {lab && <label>{tt("Ending verse")}<select value={end} onChange={e => change({ end: +e.target.value })}>{options(verses.filter(n => n >= start))}</select></label>}
        </section>
        <button className="primary" disabled={!valid} onClick={() => change({ step: lab ? 4 : 5 })}>{tt(lab ? "Use This Passage" : "Set My Reminders")}</button>
        {!lab && <button disabled={!valid} onClick={() => finish(false)}>{tt("Skip to Bible")}</button>}
      </>)}
      {step === 4 && <>
        <h1>{tt(plan ? "Make room for the Word." : "Let the Word shape your life.")}</h1>
        {plan ? <>
          {draft.existingStart ? <p>{tt("Start date")}: {new Date(draft.existingStart).toLocaleDateString()}</p> :
            <label>{tt("Start date")}<input type="date" value={startDate} min={dateString()} max={dateString(30)} onChange={e => change({ startDate: e.target.value })} /></label>}
          {dayPicker}
          <label>{tt("Readings per day")}<select value={readingsPerDay} onChange={e => change({ readingsPerDay: +e.target.value })}>{options([1,2,3])}</select></label>
        </> : methodSteps.map(({ key: id, label, text, icon: Icon }) => <section className="flex items-center gap-4" key={id}>
          <Icon className="shrink-0" /><div><b>{tt(label)}</b><p>{tt(text)}</p></div></section>)}
        <button className="primary" disabled={plan && !draft.existingStart && (!startDate || startDate < dateString() || startDate > dateString(30))}
          onClick={() => change({ step: 5 })}>{tt("Set My Reminders")}</button>
      </>}
      {step === 5 && <>
        <h1>{tt("Build a steady rhythm.")}</h1>
        {lab && dayPicker}
        <label>{tt("Reminder time")}<input type="time" value={time} onChange={e => change({ time: e.target.value })} /></label>
        <p>{tt("Reminders use your local time while the app is open.")}</p>
        <button className="primary" disabled={!time} onClick={() => finish(true)}>{tt("Enable Notifications & Continue")}</button>
        <button onClick={() => finish(false)}>{tt("Continue Without Notifications")}</button>
      </>}
      {(error || model.data.error) && <p role="alert">{tt(error || model.data.error)}</p>}
      {step === 3 && error && !(plan && locked) && <button onClick={() => { setError(""); setRetry(n => n + 1); }}>{tt("Try again")}</button>}
      <button className="link" onClick={() => model.actions.deferLabSetup()}>{tt("Skip for now")}</button>
    </fieldset>
  </main>;
}
