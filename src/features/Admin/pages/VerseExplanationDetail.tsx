// VerseExplanationDetail — thin page composing hook + components (no inline HTML)
"use client";

import { useVerseExplanationDetail } from "../hooks/useVerseExplanationDetail";
import VerseExplanationDetailHeader from "../components/VerseExplanationDetailHeader";
import { VerseExplanationDetailContent } from "../components/VerseExplanationDetailContent";
import BookOverviewLoading from "../../Bible/components/BookOverviewLoading";
import BookOverviewEmpty from "../../Bible/components/BookOverviewEmpty";
import { tt } from "@/components/languages/hardcodedTranslate";
import '../../Bible/theme/bookOverview.css';

export default function VerseExplanationDetail() {
  const { data, actions } = useVerseExplanationDetail();
  const item = data.item;

  return (
    <div className="book-prologue-view consumer-book-overview h-full flex flex-col">
      <VerseExplanationDetailHeader
        reference={data.reference}
        onBack={actions.backToList}
        onEdit={item ? () =>
          actions.navigate("/admin/add-verse-explanation", {
            state: { explanationId: item?.id },
          })
        : undefined}
      />

      <main className="flex-1 min-h-0 overflow-y-auto">
        {data.loading ? (
          data.previewText ? (
            <article className="prologue-page-shell">
              <header className="prologue-hero">
                <h1>{data.reference}</h1>
                <p className="prologue-prose">{data.previewText}</p>
              </header>
              <div
                role="progressbar"
                aria-label={tt("Loading verse explanation…")}
                className="mt-4 h-1.5 overflow-hidden rounded-full bg-primary/15"
              >
                <div className="verse-explanation-loading-bar h-full w-1/3 rounded-full bg-primary" />
              </div>
            </article>
          ) : <BookOverviewLoading />
        ) : item ? (
          <VerseExplanationDetailContent item={item} />
        ) : (
          <BookOverviewEmpty />
        )}
      </main>
    </div>
  );
}
