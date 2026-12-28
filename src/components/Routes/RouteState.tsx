import { Navigate, Outlet, useLocation, useParams } from "react-router-dom";
import { routes } from "./routes";

// Old bookmarks are replaced before mounting the destination or fetching a record.
export const legacyPaths: Record<string, string> = {
  "/journal/view/:entryId": routes.journalDetail.path,
  "/journal/entry/:entryId": routes.journalEntry.path,
  "/journal/:entryId": routes.journalDetail.path,
  "/edit-reading-plan/:planId": routes.editReadingPlan.path,
  "/reading-plan-detail/:planId": routes.readingPlanDetail.path,
  "/reading-plan/:planId": routes.readingPlanDetail.path,
  "/daily-reading/:planId/:day": routes.dailyReading.path,
  "/lab-review/:sessionId": routes.labReview.path,
  "/bible-study/:book/:chapter/:verseStart/:verseEnd?": routes.labFlow.path,
  "/admin/study-tools/words/:strongsId/edit": routes.editStudyWord.path,
  "/admin/edit-verse-explanation/:bookName/:chapter/:verseNumber": routes.editVerseExplanation.path,
  "/admin/edit-book-prologue/:bookName": routes.bookPrologueEditor.path,
  "/admin/book-prologues/:bookName": routes.bookPrologueDetail.path,
  "/admin/users/:userId": routes.adminUserDetail.path,
  "/admin/reading-plans/:planId": routes.adminReadingPlanDetail.path,
};

export function LegacyPath({ to }: { to: string }) {
  const params = useParams();
  return <Navigate replace to={to} state={params} />;
}

const required: Record<string, [string, ...string[]]> = {
  [routes.journalDetail.path]: ["/journal", "entryId"],
  [routes.journalEntry.path]: ["/journal", "entryId"],
  [routes.labReview.path]: ["/lab-home", "sessionId"],
  [routes.editReadingPlan.path]: ["/reading-plans", "planId"],
  [routes.readingPlanDetail.path]: ["/reading-plans", "planId"],
  [routes.dailyReading.path]: ["/reading-plans", "planId", "day"],
  [routes.adminReadingPlanDetail.path]: ["/reading-plans", "planId"],
  [routes.adminUserDetail.path]: ["/admin/users", "userId"],
  [routes.bookPrologueDetail.path]: ["/admin/book-prologues", "bookName"],
  [routes.editStudyWord.path]: ["/admin/study-tools", "strongsId"],
  [routes.editVerseExplanation.path]: ["/admin/verse-explanations", "bookName", "chapter", "verseNumber"],
};

const legacyQueries = new Set([
  "/journal/new", "/daily-reading", "/lab-review", "/bible-study",
  "/search", "/study-bible", "/book-overview", "/daily-devotion-detail",
  "/strongs-dictionary", "/daily-devotions", "/support", "/admin/support",
]);

export function RouteState() {
  const { pathname, state, search } = useLocation();
  const path = pathname.replace(/\/+$/, "").toLowerCase();
  if (search && legacyQueries.has(path)) {
    const fields = Object.fromEntries(new URLSearchParams(search));
    if (path === "/daily-devotion-detail") {
      try {
        return <Navigate replace to={path} state={{ devotion: JSON.parse(fields.devotion) }} />;
      } catch {
        return <Navigate replace to="/daily-devotions" />;
      }
    }
    if (path === "/bible-study" && fields.bookName) fields.book = fields.bookName;
    if (path === "/search" && fields.q) fields.query = fields.q;
    if (path === "/book-overview" && fields.return) fields.returnUrl = fields.return;
    if (path === "/journal/new") delete fields.entryId;
    return <Navigate replace to={path} state={{ ...fields, ...state }} />;
  }
  const rule = required[path];
  if (rule && rule.slice(1).some(key => !state?.[key])) {
    return <Navigate replace to={rule[0]} />;
  }
  return <Outlet />;
}
