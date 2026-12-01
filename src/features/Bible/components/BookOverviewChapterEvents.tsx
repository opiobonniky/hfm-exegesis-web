import type { BookOverviewSection } from '@/services/bookProloguesApi';

interface Props {
  sections: BookOverviewSection[];
  /** Render every section open instead of behind a disclosure. */
  expanded?: boolean;
}

export function BookOverviewChapterEvents({ sections, expanded = false }: Props) {
  return <ol className="prologue-structure">
    {sections.map((section, index) => {
      const title = <>{section.range && <span className="prologue-range">{section.range}</span>} {section.title}</>;
      const details = section.details?.length ? (
        <ul className="prologue-text-list">{section.details.map((detail, i) => <li key={i}>{detail}</li>)}</ul>
      ) : null;

      // Editing views keep the whole structure visible; the reader view keeps
      // the collapsible chapters so long books stay scannable.
      if (expanded) {
        return <li key={index}>
          <p>{title}</p>
          {details}
        </li>;
      }

      return <li key={index}>
        {details ? <details><summary>{title}</summary>{details}</details> : <p>{title}</p>}
      </li>;
    })}
  </ol>;
}
