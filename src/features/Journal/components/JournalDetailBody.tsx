import type { Translations } from "@/components/languages/type";
import type { JournalDetailCategoryMeta, JournalDetailEntry, JournalDetailMoodInfo, JournalDetailReflectionSection } from "../types";
import JournalDetailContentBlock from "./JournalDetailContentBlock";
import JournalDetailLeafDivider from "./JournalDetailLeafDivider";
import JournalDetailMetaRow from "./JournalDetailMetaRow";
import JournalDetailReflectionList from "./JournalDetailReflectionList";
import JournalDetailTagsBlock from "./JournalDetailTagsBlock";
import JournalDetailTimestamps from "./JournalDetailTimestamps";
import JournalDetailTitleBlock from "./JournalDetailTitleBlock";
import JournalListen from "./JournalListen";
import { useLanguage } from "@/components/languages/languageProvider";

export interface JournalDetailBodyProps {
  entry: JournalDetailEntry;
  t: Translations;
  category: JournalDetailCategoryMeta;
  mood: JournalDetailMoodInfo | null;
  tags: string[];
  reflectionSections: JournalDetailReflectionSection[];
  formatDate: (date: string) => string;
  formatDateShort: (date: string) => string;
}

export default function JournalDetailBody(props: JournalDetailBodyProps) {
  const { lang } = useLanguage();
  const { bookName, chapter, verseNumber } = props.entry;
  const reference = bookName ? [bookName, [chapter, verseNumber].filter(Boolean).join(":")].filter(Boolean).join(" ") : "";
  const categoryLabel = props.t.journal[props.category.labelKey as keyof Translations["journal"]] || props.category.label;
  return (
    <article className="max-w-[720px] mx-auto px-5 py-8 [overflow-wrap:anywhere]">
      <JournalDetailMetaRow category={props.category} categoryLabel={categoryLabel} mood={props.mood} createdOn={props.entry.createdOn} formatDate={props.formatDate} />
      <JournalDetailTitleBlock title={props.entry.title} reference={reference} />
      <JournalListen key={`${props.entry.id}:${lang}`} language={lang} entry={props.entry} reference={reference} sections={props.reflectionSections} />
      <JournalDetailContentBlock content={props.entry.content} />
      <JournalDetailReflectionList sections={props.reflectionSections} />
      <JournalDetailTagsBlock tags={props.tags} />
      <JournalDetailLeafDivider />
      <JournalDetailTimestamps createdOn={props.entry.createdOn} updatedOn={props.entry.updatedOn} formatDate={props.formatDateShort} />
    </article>
  );
}
