import { Check, BookOpen } from "lucide-react";
import { Link } from "react-router-dom";
import { routes } from "@/components/Routes/routes";
import { tt } from "@/components/languages/hardcodedTranslate";
import { displayDigits } from "@/services/numberLocale/format";
import hero from "@/assets/logos/hero-bg.webp";
import { STAGE_ORDER } from "../constants";
import type { LabSession } from "../types";

type Study = Pick<LabSession, "id" | "currentStage" | "completed" | "passageRef">;
export function studyStatus(session: Study) {
  if (session.currentStage === "abandoned") return "Abandoned";
  return session.completed || session.currentStage === "completed" ? "Completed" : "In progress";
}

export function StudyProgress({ session }: { session: Study }) {
  const status = studyStatus(session);
  if (status === "Abandoned") return null;
  const index =
    status === "Completed" ? STAGE_ORDER.length : STAGE_ORDER.findIndex((s) => s === session.currentStage);
  return (
    <ol className="my-4 flex text-center text-xs">
      {STAGE_ORDER.map((stage, i) => (
        <li
          key={stage}
          aria-current={i === index ? "step" : undefined}
          className={`relative flex-1 ${i > index ? "opacity-60" : "font-semibold"}`}
        >
          {i < 4 && <span className="absolute start-[60%] top-2 h-px w-4/5 bg-current opacity-40" />}
          <span
            className={`mx-auto mb-1 grid size-4 place-items-center rounded-full border ${i < index ? "border-teal-400 bg-teal-500 text-white" : ""}`}
          >
            {i < index ? (
              <Check size={12} />
            ) : (
              i === index && <span className="size-2 rounded-full bg-current" />
            )}
          </span>
          {tt(stage[0].toUpperCase() + stage.slice(1))}
        </li>
      ))}
    </ol>
  );
}

export function StudyBanner({ session, home = false }: { session?: Study | null; home?: boolean }) {
  const status = session && studyStatus(session);
  const resume = status === "In progress";
  return (
    <section
      className="rounded-2xl bg-slate-900 bg-cover bg-center p-5 text-white shadow-md sm:p-6"
      style={{ backgroundImage: `linear-gradient(100deg,#071b30f5,#102846a8),url(${hero})` }}
    >
      <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-amber-200">
        <BookOpen size={16} />
        {tt("Exegesis Lab")}
      </div>
      <h2 className="mt-3 font-serif text-3xl font-semibold">
        {session ? displayDigits(session.passageRef) : tt("Study the Word")}
      </h2>
      {session ? (
        <>
          <p className="mt-1 text-sm">{tt(status!)}</p>
          <StudyProgress session={session} />
        </>
      ) : (
        <p className="my-3 text-sm">
          {tt("A 5-stage guided journey through Scripture — from observation to application.")}
        </p>
      )}
      <div className="mt-4 flex flex-wrap gap-3 text-sm font-semibold">
        {session && (
          <Link
            className="rounded-xl bg-white px-5 py-3 text-slate-900 hover:bg-amber-100"
            to={resume ? routes.labFlow.path : routes.labReview.path}
            state={{ sessionId: session.id }}
          >
            {tt(resume ? "Continue Study" : "View Study")}
          </Link>
        )}
        {home && (
          <Link
            className="rounded-xl border border-white/60 px-5 py-3 hover:bg-white/10"
            to={routes.studyBible.path}
          >
            {tt("Open Lab")}
          </Link>
        )}
      </div>
    </section>
  );
}
