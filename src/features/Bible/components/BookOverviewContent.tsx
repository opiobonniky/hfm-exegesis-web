import { useState, type ReactNode } from 'react';
import { ChevronDown } from 'lucide-react';
import type { BookPrologue } from '@/services/bookProloguesApi';
import { tt } from '@/components/languages/hardcodedTranslate';
import { BookOverviewChapterEvents } from './BookOverviewChapterEvents';
import OverviewListen from './OverviewListen';
import { useLanguage } from '@/components/languages/languageProvider';

interface BookOverviewContentProps {
  bookName: string;
  prologue: BookPrologue;
  designation: string | null;
  testamentLabel: string;
}

function Note({ title, wide, children }: { title: string; wide?: boolean; children: ReactNode }) {
  return <section className={`prologue-note${wide ? ' prologue-note-wide' : ''}`}>
    <div className="prologue-note-heading"><h2>{title}</h2></div>
    {children}
  </section>;
}

function DetailBlock({ label, value }: { label: string; value?: string | null }) {
  if (!value?.trim()) return null;
  return <Note title={label} wide={value.length > 280}><p className="prologue-prose">{value}</p></Note>;
}

function BulletList({ label, items }: { label: string; items?: string[] | null }) {
  if (!items?.length) return null;
  return <Note title={label} wide={items.join(' ').length > 280}>
    <ul className="prologue-text-list">{items.map((item, index) => <li key={index}>{item}</li>)}</ul>
  </Note>;
}

// Spend the reading budget in display order. Keep list items and Scripture intact.
function overviewPortion(source: BookPrologue, budget: number) {
  let hasMore = false;
  function prose(value?: string | null) {
    if (!value?.trim()) return value;
    if (budget <= 0) { hasMore = true; return null; }
    const limit = budget * 300;
    budget -= Math.ceil(value.length / 300);
    if (value.length <= limit + 80) return value;
    hasMore = true;
    const prefix = value.slice(0, limit);
    const boundary = Math.max(prefix.lastIndexOf(' '), prefix.lastIndexOf('\n'));
    const end = boundary > limit * 0.75 ? boundary : limit;
    return prefix.slice(0, end).replace(/[\uD800-\uDBFF]$/, '').trimEnd() + '…';
  }
  function list<T>(items?: T[] | null) {
    if (!items?.length) return items;
    const count = Math.max(0, budget * 2);
    budget -= Math.ceil(items.length / 2);
    if (items.length <= count) return items;
    hasMore = true;
    return items.slice(0, count);
  }
  const prologue = {
    ...source, summary: prose(source.summary), background: prose(source.background),
    structure: list(source.structure), authorDetail: prose(source.authorDetail),
    audience: prose(source.audience), purpose: prose(source.purpose), lessons: prose(source.lessons),
    applications: list(source.applications), keyScripture: list(source.keyScripture),
    keyTheme: prose(source.keyTheme), mainThemes: list(source.mainThemes), keyPeople: list(source.keyPeople),
    keyVerses: list(source.keyVerses), christConnection: prose(source.christConnection),
  };
  return { prologue, hasMore };
}

export default function BookOverviewContent({ bookName, prologue: source, designation, testamentLabel }: BookOverviewContentProps) {
  const { lang } = useLanguage();
  const [budget, setBudget] = useState(6);
  const { prologue, hasMore } = overviewPortion(source, budget);
  const facts = [
    { label: 'Author', value: prologue.author },
    { label: 'Chapters', value: prologue.chapters },
    { label: 'Date Written', value: prologue.dateWritten },
    { label: 'Location Written', value: prologue.locationWritten },
  ].filter(fact => fact.value != null && fact.value !== '');

  return <article className="prologue-page-shell">
    <header className="prologue-hero">
      <div className="prologue-heading-meta">
        <span>{tt('Book overview')} / {bookName}</span><span>{tt(testamentLabel)}</span>
        <OverviewListen key={`${lang}:${bookName}`} bookName={bookName} prologue={source} designation={designation}
          onListen={() => setBudget(Infinity)} />
      </div>
      <h1>{prologue.title?.trim() || bookName}</h1>
      {designation && <p className="prologue-deck">{designation}</p>}
      {!!facts.length && <dl className="prologue-facts">{facts.map(fact => <div key={fact.label}>
        <dt>{tt(fact.label)}</dt><dd>{fact.value}</dd>
      </div>)}</dl>}
    </header>

    <section aria-label={tt('Book study notes')}>
      <div className="prologue-section-label"><span>{tt('Explore the book')}</span><span>{bookName}</span></div>
      <div className="prologue-paper"><div className="prologue-card-grid">
        <DetailBlock label={tt('Overview')} value={prologue.summary} />
        <DetailBlock label={tt('Background and History')} value={prologue.background} />
        {!!prologue.structure?.length && <Note title={tt('Structure')} wide>
          <BookOverviewChapterEvents sections={prologue.structure} />
        </Note>}
        <DetailBlock label={tt('About the Author')} value={prologue.authorDetail} />
        <DetailBlock label={tt('Who The Book Was Written To')} value={prologue.audience} />
        <DetailBlock label={tt('Purpose')} value={prologue.purpose} />
        <DetailBlock label={tt('What Do We Learn From {book}?').replace('{book}', bookName)} value={prologue.lessons} />
        <BulletList label={tt('Key Applications')} items={prologue.applications} />
        {!!prologue.keyScripture?.length && <Note title={tt('Key Scripture')} wide>
          <div className="prologue-scriptures notranslate" translate="no">{prologue.keyScripture.map((verse, index) => <figure key={index}>
            {verse.text && <blockquote>{verse.text}</blockquote>}<figcaption>{verse.reference}</figcaption>
          </figure>)}</div>
        </Note>}
        <DetailBlock label={tt('Key Theme')} value={prologue.keyTheme} />
        <BulletList label={tt('Main Themes')} items={prologue.mainThemes} />
        <BulletList label={tt('Key People')} items={prologue.keyPeople} />
        <BulletList label={tt('Key Verses')} items={prologue.keyVerses} />
        <DetailBlock label={tt('Connection to Christ')} value={prologue.christConnection} />
      </div></div>
      {hasMore && <button type="button" onClick={() => setBudget(current => current + 10)}
        className="mt-4 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary/10 text-sm font-semibold text-foreground hover:bg-primary/15">
        {tt('Read More')}<ChevronDown aria-hidden size={18} />
      </button>}
    </section>
  </article>;
}
