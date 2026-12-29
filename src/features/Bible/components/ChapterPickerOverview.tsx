import { useBookOverview } from "../hooks/useBookOverview";
import { BookOpen, ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";
import { tt } from "@/components/languages/hardcodedTranslate";

export default function ChapterPickerOverview({ book }: { book: string }) {
  const { data: { prologue, loading } } = useBookOverview(book);
  if (!loading && !prologue) return null;
  const title = prologue?.title?.trim() || book;
  const text = (prologue?.summary?.trim() || prologue?.purpose?.trim() || prologue?.background?.trim() || "").replace(/\s+/g, " ");
  const summary = text.match(/^.*?(?:[。！？।॥؟۔]+|[.!?…]+(?=["”’»)]*(?:\s|$)))["”’»)]*/u)?.[0] || text;
  const theme = prologue?.keyTheme?.trim();
  return <Link to="/book-overview" state={{ book, fromChapters: true }}
    className="mb-4 block rounded-2xl bg-gradient-to-br from-slate-900 to-blue-900 p-5 text-white shadow-sm hover:shadow-md focus-visible:ring-2 focus-visible:ring-ring">
    <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-200">
      <BookOpen size={17} aria-hidden />{tt("Book Overview")}<span className="h-px flex-1 bg-white/25" />
    </span>
    <strong className="mt-2 block text-xl">{title}</strong>
    <span className="mt-2 line-clamp-4 text-sm leading-relaxed text-slate-100">{summary || (loading && tt("Loading…"))}</span>
    {theme && theme !== title && theme !== summary && <span className="mt-2 line-clamp-2 text-sm">
      <strong className="text-sky-200">{tt("Key Theme")}: </strong>{theme}
    </span>}
    <span className="mt-4 flex items-center justify-between border-t border-white/25 pt-3 text-sm font-bold text-amber-200">
      {tt("Read full overview")}<ChevronRight size={17} aria-hidden className="rtl:rotate-180" />
    </span>
  </Link>;
}
