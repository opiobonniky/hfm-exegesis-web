// VerseExplanationDetail — read-only view laid out like the consumer Book
// Overview (same hero, fact list, paper and note grid).
"use client";

import { useState, type ReactNode } from "react";
import { sendPostRequest } from "@/services/api";
import { useNavigate } from "react-router-dom";
import { Edit2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/components/languages/languageProvider";
import { displayDate } from "@/services/numberLocale/format";
import { strongsTokens, studyStrongsText } from "@/features/DailyContent/helpers/editorContent";
import type { VerseExplanationDetail } from "../types";
import { bibleVersionFullName } from "../utils";
import { tt } from '@/components/languages/hardcodedTranslate';

interface Props {
  item: VerseExplanationDetail;
}

const parseTakeaways = (value: unknown): string[] => {
  if (Array.isArray(value)) {
    return value
      .map((item) => (typeof item === "string" ? item.trim() : String(item ?? "").trim()))
      .filter(Boolean);
  }

  if (typeof value === "string") {
    const trimmed = value.trim();
    if (!trimmed) return [];

    try {
      const parsed = JSON.parse(trimmed);
      if (Array.isArray(parsed)) return parseTakeaways(parsed);
    } catch {
      // ignore and fall through to a single-item array
    }

    return [trimmed];
  }

  return [];
};

function Note({ title, wide, children }: { title: string; wide?: boolean; children: ReactNode }) {
  return (
    <section className={`prologue-note${wide ? ' prologue-note-wide' : ''}`}>
      <div className="prologue-note-heading"><h2>{title}</h2></div>
      {children}
    </section>
  );
}

function TextBlock({ label, value, wide }: { label: string; value?: string | null; wide?: boolean }) {
  if (!value?.trim()) return null;
  return (
    <Note title={label} wide={wide ?? value.length > 280}>
      <p className="prologue-prose whitespace-pre-wrap break-words">{value}</p>
    </Note>
  );
}

function BulletList({ label, items }: { label: string; items?: string[] | null }) {
  if (!items?.length) return null;
  return (
    <Note title={label} wide={items.join(' ').length > 280}>
      <ul className="prologue-text-list">
        {items.map((item, index) => <li key={index}>{item}</li>)}
      </ul>
    </Note>
  );
}

function formatWordStudy(
  { surfaceText, customDefinition }: VerseExplanationDetail['wordStudies'][number],
  strongsIds: string[],
) {
  const surface = surfaceText?.trim() ?? '';
  const definition = customDefinition?.trim();
  // A single spaced hyphen or typographic dash is explicit. Use the last
  // one so hyphenated labels and earlier synonym separators stay together.
  const dashes = [...surface.matchAll(/(?<![-–—])[-–—](?![-–—])/gu)];
  const explicit = dashes.filter(({ index, 0: dash }) =>
    index > 0 && index < surface.length - 1 &&
    (dash !== '-' || /\s/u.test(surface[index - 1]) || /\s/u.test(surface[index + 1]))).at(-1);
  // A tight ASCII hyphen can be part of a word. Treat it as a separator
  // when the suffix looks like a titled transliteration or original script.
  const compact = !explicit && surface.match(/^(.+?)(?<![-–—])-(?![-–—])(?=[\p{Lu}\p{Script=Hebrew}\p{Script=Greek}])(.+)$/u);
  const gloss = explicit ? surface.slice(0, explicit.index) : compact ? compact[1] : surface;
  const label = gloss.trim().replace(/[ \t]+\/[ \t]+/g, ' -- ');
  const transliteration = explicit ? surface.slice(explicit.index + 1).trim() : compact ? compact[2].trim() : '';
  if (!transliteration || /^[ \t]*(?:Greek|Hebrew|Transliteration):/im.test(definition ?? '')) {
    return { label, explanation: definition };
  }

  const prefix = strongsIds[0]?.[0];
  const language = prefix && strongsIds.every(id => id.startsWith(prefix))
    ? (prefix === 'G' ? tt('Greek') : tt('Hebrew'))
    : tt('Transliteration');
  return { label, explanation: [`${language}: ${transliteration}`, definition].filter(Boolean).join('\n') };
}

export function VerseExplanationDetailContent({ item }: Props) {
  return item ? <Study key={item.id} source={item} /> : null;
}

function Study({ source }: { source: VerseExplanationDetail }) {
  const navigate = useNavigate();
  const { lang } = useLanguage();
  const [preview, setPreview] = useState<VerseExplanationDetail | null>(null);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const item = preview ?? source;
  const togglePreview = async () => {
    if (preview) return setPreview(null);
    setLoading(true);
    setFailed(false);
    try {
      const response = await sendPostRequest<VerseExplanationDetail>("bible", "get-verse-explanation", {
        bookName: source.bookName, chapter: source.chapter, verseNumber: source.verseNumber, bibleVersion: "NKJV",
      }, { includeLanguage: false });
      const result = response.returnData;
      if (response.returnCode !== 200 || result?.bibleVersion !== "NKJV" || String(result.id) !== String(source.id)) {
        setFailed(true);
      } else setPreview(result);
    } catch {
      setFailed(true);
    } finally {
      setLoading(false);
    }
  };

  const {
    id,
    bookName,
    chapter,
    verseNumber,
    verseEnd,
    bibleVersion,
    isPublished,
    exegesis,
    studyMetadata,
    wordStudies,
    practicalApps,
    crossReferences,
    themes,
  } = item;
  const takeaways = parseTakeaways(studyMetadata?.takeaways ?? item.takeaways);
  const themeNames = [...(themes ?? [])]
    .sort((first, second) => first.sortOrder - second.sortOrder)
    .map(({ themeName }) => themeName?.trim())
    .filter(Boolean);
  const reference = `${bookName} ${chapter}:${verseNumber}${verseEnd ? `–${verseEnd}` : ''}`;
  const versionName = bibleVersionFullName(bibleVersion);

  // Use the same id first, so a list that was filtered/ordered differently
  // still returns to this exact record.
  const edit = () => navigate("/admin/add-verse-explanation", { state: { explanationId: id } });

  const background = [
    studyMetadata?.backgroundAuthor && `${tt("Author")}: ${studyMetadata.backgroundAuthor}`,
    studyMetadata?.backgroundBook && `${tt("Book")}: ${studyMetadata.backgroundBook}`,
    studyMetadata?.backgroundContext,
  ].filter(Boolean).join('\n\n');

  const createdLabel = item.createdOn ? displayDate(item.createdOn, lang) : null;
  const updatedLabel = item.updatedOn ? displayDate(item.updatedOn, lang) : null;

  const facts = [
    { label: 'Version', value: versionName },
    { label: 'Status', value: preview ? tt('Generated preview') : isPublished !== false ? tt('Published') : tt('Draft') },
    { label: 'Created', value: createdLabel },
    { label: 'Updated', value: updatedLabel },
  ].filter(fact => fact.value != null && fact.value !== '');

  return (
    <article className="prologue-page-shell">
      <header className="prologue-hero">
        <div className="prologue-heading-meta">
          <span>{tt('Verse explanation')} / {bookName}</span>
          <span>{versionName}</span>
        </div>
        <h1>{reference}</h1>
        {/^(BSB|Berean)$/i.test(source.bibleVersion) && (
          <Button variant="outline" disabled={loading} onClick={togglePreview}>
            {loading ? tt("Loading…") : preview ? tt("Show original") : tt("Preview NKJV")}
          </Button>
        )}
        {failed && <p role="alert">{tt("NKJV preview unavailable.")}</p>}
        {item.generation?.quality?.requiresReview && (
          <details className="my-3 text-sm">
            <summary className="cursor-pointer">{tt("Review suggested")} ({item.generation.quality.issues.length})</summary>
            <ul className="list-disc ps-5">
              {item.generation.quality.issues.map(({ field, code }, index) => (
                <li key={index}>{field}: {code.replace(/-/g, " ")}</li>
              ))}
            </ul>
            {item.generation.quality.unresolved.map((text, index) => (
              <blockquote key={index} translate="no">{text}</blockquote>
            ))}
          </details>
        )}
        {item.verseText && (
          <blockquote className="prologue-deck notranslate" translate="no">
            {item.verseText}
          </blockquote>
        )}
        {!!facts.length && (
          <dl className="prologue-facts">
            {facts.map(fact => (
              <div key={fact.label}>
                <dt>{fact.label}</dt>
                <dd>{fact.value}</dd>
              </div>
            ))}
          </dl>
        )}
      </header>

      <section aria-label={tt('Explanation study notes')}>
        <div className="prologue-section-label">
          <span>{tt('Explore the explanation')}</span>
          <span>{reference}</span>
        </div>
        <div className="prologue-paper">
          <div className="prologue-card-grid">
            <TextBlock label={tt('Theological Explanation')} value={exegesis?.explanationText} wide />
            <TextBlock label={tt('Application')} value={exegesis?.applicationText} wide />
            <TextBlock label={tt('Introduction')} value={studyMetadata?.introduction} />
            <TextBlock label={tt('Background and History')} value={background} wide />
            <BulletList label={tt('Themes')} items={themeNames} />

            {wordStudies?.length > 0 && (
              <Note title={`${tt("Strong's Word Studies")} (${wordStudies.length})`} wide>
                <div className="prologue-card-grid">
                  {wordStudies.map((study, index) => {
                    const strongsIds = strongsTokens(studyStrongsText(study));
                    const { label, explanation } = formatWordStudy(study, strongsIds);
                    return (
                      <div key={index} className="prologue-note">
                        <p className="prologue-prose flex flex-wrap items-center gap-2">
                          <strong>{label}</strong>
                          {strongsIds.map(id => (
                            <span key={id} dir="ltr" translate="no" className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
                              {id}
                            </span>
                          ))}
                        </p>
                        {explanation && <p className="prologue-prose whitespace-pre-line">{explanation}</p>}
                      </div>
                    );
                  })}
                </div>
              </Note>
            )}

            {crossReferences?.length > 0 && (
              <Note title={`${tt('Cross References')} (${crossReferences.length})`} wide>
                <ul className="divide-y divide-border/60">
                  {crossReferences.map((crossReference, index) => {
                    const crReference = `${crossReference.bookName} ${crossReference.chapter}:${crossReference.verseNumber}${crossReference.verseEnd ? `–${crossReference.verseEnd}` : ''}`;
                    return (
                      <li key={index} className="space-y-2.5 py-4 first:pt-1 last:pb-0">
                        <h3 className="text-sm font-semibold">{crReference}</h3>
                        {crossReference.referenceText?.trim() && (
                          <blockquote className="whitespace-pre-wrap break-words rounded-e-md border-s-2 border-primary/50 bg-primary/5 px-3 py-2 font-serif text-base italic leading-relaxed">
                            {crossReference.referenceText}
                          </blockquote>
                        )}
                        {crossReference.commentary?.trim() && (
                          <div className="space-y-1">
                            <p className="text-xs font-semibold text-muted-foreground">{tt('Commentary')}</p>
                            <p className="prologue-prose">{crossReference.commentary}</p>
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </Note>
            )}

            <BulletList
              label={tt('Practical Applications')}
              items={practicalApps?.map(application => application.applicationText).filter(Boolean)}
            />
            <TextBlock label={tt('Final Thoughts')} value={studyMetadata?.finalThoughts} wide />
            <BulletList label={tt('Takeaways')} items={takeaways} />
          </div>
        </div>
      </section>

      <div className="flex justify-end pt-4">
        <Button variant="outline" onClick={edit} className="gap-2 rounded-full">
          <Edit2 className="h-3.5 w-3.5" />
          {preview ? tt('Edit original') : tt('Edit explanation')}
        </Button>
      </div>
    </article>
  );
}
