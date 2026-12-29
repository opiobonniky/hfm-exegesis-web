import type { HighlightItem } from "../hooks/useHighlightsPage";
import { BibleGroupSection, BibleSubGroup } from "./BibleGroupSection";
import { HighlightCard } from "./HighlightCard";
import { useLanguage } from "@/components/languages/languageProvider";
import { displayDigits } from "@/services/numberLocale/format";

interface Props {
  grouped: Record<string, Record<number, HighlightItem[]>>;
  verseTextMap: Record<string, string>;
  deleting: number | null;
  getColor: (colorId: number) => { color: string; label: string };
  onGoToReader: (bookName: string, chapter: number, verse?: number) => void;
  onDelete: (id: number) => void;
}

export function HighlightsList({ grouped, verseTextMap, deleting, getColor, onGoToReader, onDelete }: Props) {
  const { lang } = useLanguage();
  return (
    <>
      {Object.entries(grouped).map(([book, chapters]) => (
        <BibleGroupSection key={book} label={book}>
          {Object.entries(chapters).map(([chapter, verses]) => (
            <BibleSubGroup key={chapter} label={`Chapter ${displayDigits(chapter, lang)}`}>
              {verses.map((verse) => (
                <HighlightCard
                  key={verse.id}
                  bookName={verse.bookName}
                  chapter={verse.chapter}
                  verseNumber={verse.verseNumber}
                  verseText={verseTextMap[`${verse.bookName} ${verse.chapter}:${verse.verseNumber}`]}
                  color={getColor(verse.colorId)}
                  note={verse.note}
                  createdOn={verse.createdOn}
                  deleting={deleting === verse.id}
                  onGoToReader={() => onGoToReader(verse.bookName, verse.chapter, verse.verseNumber)}
                  onDelete={() => onDelete(verse.id)}
                />
              ))}
            </BibleSubGroup>
          ))}
        </BibleGroupSection>
      ))}
    </>
  );
}
