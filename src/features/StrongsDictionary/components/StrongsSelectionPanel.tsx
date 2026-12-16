import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { WordDetail } from "./WordDetail";
import type { StrongsDictionaryPageData } from "../hooks/useStrongsDictionaryPage";
import { tt } from '@/components/languages/hardcodedTranslate';
import { useLanguage } from "@/components/languages/languageProvider";

interface StrongsSelectionPanelProps {
  selectedWord: StrongsDictionaryPageData["selectedWord"];
  isFavorited: StrongsDictionaryPageData["isFavorited"];
  onToggleFavorite: StrongsDictionaryPageData["toggleFavorite"];
  onClose: () => void;
}

export function StrongsSelectionPanel({
  selectedWord,
  isFavorited,
  onToggleFavorite,
  onClose,
}: StrongsSelectionPanelProps) {
  const { isRtl } = useLanguage();
  const detail = selectedWord ? (
    <WordDetail
      word={selectedWord}
      isFavorited={isFavorited(selectedWord.strongsNumber)}
      onToggleFavorite={onToggleFavorite}
    />
  ) : null;

  return (
      <Sheet open={Boolean(selectedWord)} onOpenChange={(open) => !open && onClose()}>
        <SheetContent side={isRtl ? "left" : "right"} dir={isRtl ? "rtl" : "ltr"} className="book-prologue-view strongs-reader w-full overflow-y-auto p-0 sm:max-w-xl">
          <SheetHeader className="border-b px-5 py-4 text-start">
            <SheetTitle>{tt("Word study")}</SheetTitle>
          </SheetHeader>
          <div className="p-4">{detail}</div>
        </SheetContent>
      </Sheet>
  );
}
