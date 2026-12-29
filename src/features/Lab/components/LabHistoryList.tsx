import { Play, CheckCircle2, FileText, ChevronRight, ScrollText } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { LabSession } from "../types";
import { tt } from "@/components/languages/hardcodedTranslate";
import { displayDigits } from "@/services/numberLocale/format";

import { StudyProgress, studyStatus } from "./StudyBanner";
import { Link } from "react-router-dom";
import { routes } from "@/components/Routes/routes";
const TimeAgo = (d: string) => {
  const diff = Date.now() - new Date(d).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${displayDigits(mins)}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${displayDigits(hrs)}h ago`;
  return `${displayDigits(Math.floor(hrs / 24))}d ago`;
};

interface Props {
  history: LabSession[];
  handleResumeStudy: (sessionId: string) => void;
  handleReviewStudy: (id: string) => void;
}

export function LabHistoryList({ history, handleResumeStudy, handleReviewStudy }: Props) {
  return (
    <section className="max-w-2xl mx-auto w-full px-4 sm:px-6 py-6">
      <div className="flex items-center gap-2 mb-4">
        <ScrollText className="w-4 h-4 text-muted-foreground/50" />
        <p className="text-xs font-bold text-foreground">{tt("Previous Studies")}</p>
        <span className="text-[10px] text-muted-foreground/50 ml-auto">
          {displayDigits(history.length)}
          {tt("total")}
        </span>
      </div>
      <div className="space-y-2">
        {history.map((session) => {
          const statusLabel = studyStatus(session);
          const isActive = statusLabel === "In progress";
          const isCompleted = statusLabel === "Completed";
          return (
            <article key={session.id} className="rounded-2xl border bg-card px-4 py-2">
              <button
                onClick={() => (isActive ? handleResumeStudy(session.id) : handleReviewStudy(session.id))}
                className="group w-full rounded-xl text-start hover:bg-muted/50"
              >
                <div className="p-3.5 flex items-center gap-3">
                  <div
                    className={cn(
                      "w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-transform group-hover:scale-105",
                      isActive ? "bg-primary/10" : isCompleted ? "bg-green-500/10" : "bg-muted/50",
                    )}
                  >
                    {isActive ? (
                      <Play className="w-4 h-4 text-primary fill-primary/20" />
                    ) : isCompleted ? (
                      <CheckCircle2 className="w-4 h-4 text-green-500" />
                    ) : (
                      <FileText className="w-4 h-4 text-muted-foreground/50" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-foreground truncate">
                      {displayDigits(session.passageRef)}
                    </p>
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] text-muted-foreground/50">
                        {TimeAgo(session.updatedOn || session.createdOn)}
                      </span>
                      <span className="text-muted-foreground/20">&middot;</span>
                      <Badge
                        variant="outline"
                        className={cn(
                          "text-[10px] font-bold px-1.5 py-0",
                          isActive && "text-primary border-primary/30 bg-primary/8",
                          isCompleted && "text-green-600 border-green-500/30 bg-green-500/8",
                          !isActive && !isCompleted && "text-muted-foreground border-border/50 bg-muted/30",
                        )}
                      >
                        {tt(statusLabel)}
                      </Badge>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-muted-foreground/25 group-hover:text-muted-foreground/50 transition-colors shrink-0" />
                </div>
                <StudyProgress session={session} />
              </button>
              <div className="flex flex-wrap justify-between gap-2 border-t py-2 text-sm font-semibold text-primary">
                <Link
                  to={routes.bibleReader.path}
                  state={{
                    book: session.bookName,
                    chapter: session.chapter,
                    verse: session.verseStart,
                    verseEnd: session.verseEnd,
                  }}
                >
                  {tt("Read passage")}
                </Link>
                <button onClick={() => handleReviewStudy(session.id)}>{tt("View Study")}</button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
