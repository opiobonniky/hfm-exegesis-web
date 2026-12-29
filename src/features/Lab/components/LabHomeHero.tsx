import { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { BookOpen, Bookmark, Plus } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/components/languages/languageProvider";
import { tt } from "@/components/languages/hardcodedTranslate";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { activeBible, selectBible } from "@/services/activeBible";
import { displayDigits } from "@/services/numberLocale/format";
import { lastPassage } from "@/features/Bible/utils/openLastPassage";
import { PassageFields } from "@/features/Onboarding/components/PassageFields";
import { accountDraftKey } from "@/features/Onboarding/services/onboardingService";
import "@/features/Onboarding/components/readerJourney.css";
import { routes } from "@/components/Routes/routes";
import hero from "@/assets/logos/hero-bg.webp";
import { StudyBanner } from "./StudyBanner";
import type { LabSession } from "../types";

const reference = (book: string, chapter: number, verse: number) =>
  displayDigits(`${tt(book)} ${chapter}:${verse}`);

function IndependentReading({ readerId }: { readerId: string }) {
  const navigate = useNavigate();
  const { isRtl } = useLanguage();
  const [selection, setSelection] = useState(() => {
    const saved = lastPassage(readerId);
    return {
      translation: activeBible(),
      book: saved?.book ?? "John",
      chapter: saved?.chapter ?? 1,
      start: saved?.verse ?? 1,
      end: saved?.verse ?? 1,
    };
  });
  const { book, chapter, start, translation } = selection;
  const label = reference(book, chapter, start);
  const key = `${accountDraftKey(readerId)}:journey:alarm`;
  const [initial] = useState(() => {
    try {
      const alarm = JSON.parse(localStorage.getItem(`${key}:read`) || localStorage.getItem(key) || "{}");
      return alarm.path === "read" ? String(alarm.time) : "";
    } catch {
      return "";
    }
  });
  const [enabled, setEnabled] = useState(!!initial);
  const [time, setTime] = useState(initial || "19:00");
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(false);
  const live = useRef(true);
  useEffect(() => {
    live.current = true;
    return () => {
      live.current = false;
    };
  }, []);
  async function read(skip = false) {
    if (!skip && (enabled ? time : "") !== initial) {
      setBusy(true);
      try {
        if (enabled) {
          const { enableWebPush } = await import("@/services/pushService");
          if (!live.current || !(await enableWebPush()).enabled) throw new Error();
        }
        if (!live.current) return;
        const old = JSON.parse(localStorage.getItem(key) || "{}");
        if (enabled)
          localStorage.setItem(
            `${key}:read`,
            JSON.stringify({ path: "read", days: [0, 1, 2, 3, 4, 5, 6], time }),
          );
        else localStorage.removeItem(`${key}:read`);
        if (old.path === "read") localStorage.removeItem(key);
      } catch {
        setFailed(true);
        return;
      } finally {
        setBusy(false);
      }
    }
    selectBible(translation);
    navigate(routes.bibleReader.path, { state: { book, chapter, verse: start, translation } });
  }
  return (
    <div className="reader-journey independent-reading" dir={isRtl ? "rtl" : "ltr"}>
      <fieldset disabled={busy}>
        <DialogTitle>{tt("Read on my own")}</DialogTitle>
        <PassageFields
          value={selection}
          change={(patch) => setSelection({ ...selection, ...patch })}
          preview={(text) => (
            <div
              className="rounded-xl bg-slate-900 bg-cover bg-center p-4 font-serif text-white"
              style={{ backgroundImage: `linear-gradient(#071b30cc,#071b30dd),url(${hero})` }}
            >
              <div className="text-xl font-bold">
                {label} · {translation}
              </div>
              <blockquote className="mt-2 line-clamp-3">{text}</blockquote>
            </div>
          )}
        >
          {(valid) => (
            <>
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={enabled} onChange={(e) => setEnabled(e.target.checked)} />
                {tt("Daily reading reminder")}
              </label>
              {enabled && (
                <label>
                  {tt("Reminder time")}
                  <input type="time" value={time} onChange={(e) => setTime(e.target.value)} />
                  <small>{tt("While the app is open in your browser")}</small>
                </label>
              )}
              {failed && (
                <>
                  <p role="alert">
                    {tt(
                      "Could not save the reminder. Check notification permissions or continue without changes.",
                    )}
                  </p>
                  <button disabled={!valid} onClick={() => read(true)}>
                    {tt("Read without changes")}
                  </button>
                </>
              )}
              <button className="primary" disabled={!valid || (enabled && !time)} onClick={() => read()}>
                {tt("Start reading")} · {label}
              </button>
              <p>{tt("Read at your own pace. Your place is saved automatically.")}</p>
            </>
          )}
        </PassageFields>
      </fieldset>
    </div>
  );
}

export function LabHomeHero({
  activeSession,
  onStartStudy,
}: {
  activeSession: LabSession | null;
  onStartStudy: () => void;
}) {
  const { userInfo } = useAuth();
  const saved = lastPassage(userInfo?.id);
  const shortcut =
    "flex min-w-0 flex-col items-start gap-2 rounded-xl border bg-card p-4 text-start text-sm font-semibold hover:border-primary";
  return (
    <section className="mx-auto max-w-2xl space-y-3 px-4 py-5 sm:px-6">
      <StudyBanner session={activeSession} />
      <button
        onClick={onStartStudy}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary p-4 font-semibold text-primary-foreground"
      >
        <Plus size={18} />
        {tt("Start New Study")}
      </button>
      <div className="grid grid-cols-2 gap-3">
        {userInfo?.id && (
          <Dialog>
            <DialogTrigger asChild>
              <button className={shortcut} aria-label={tt("Read on my own")}>
                <BookOpen className="text-primary" />
                {tt("Read on my own")}
                <span className="text-xs font-normal text-muted-foreground">
                  {tt("Choose a passage and a reminder")}
                </span>
              </button>
            </DialogTrigger>
            <DialogContent
              aria-describedby={undefined}
              className="max-h-[90dvh] w-[94vw] overflow-y-auto rounded-xl p-0"
            >
              <IndependentReading key={userInfo.id} readerId={userInfo.id} />
            </DialogContent>
          </Dialog>
        )}
        <Link className={shortcut} to={routes.bibleReader.path} state={saved}>
          <Bookmark className="text-primary" />
          {tt(saved ? "Continue reading" : "Open Bible")}
          <span className="text-xs font-normal text-muted-foreground">
            {saved ? reference(saved.book, saved.chapter, saved.verse) : tt("Read at your own pace")}
          </span>
        </Link>
      </div>
    </section>
  );
}
