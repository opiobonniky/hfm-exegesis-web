import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Combobox } from "@/components/ui/combobox";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { CATEGORIES, getCategoryLabel } from "../constants";
import { tt } from '@/components/languages/hardcodedTranslate';

interface FormData {
  prompt: string; category: string; description: string; order: number;
  bookName: string; chapter: string; verseNumber: string; isActive: boolean;
}

interface Props {
  open: boolean; onOpenChange: (v: boolean) => void;
  editing: boolean; formData: FormData; setFormData: (fn: (p: FormData) => FormData) => void;
  saving: boolean; handleSave: () => void; t: any;
  books: string[]; handleBookChange: (v: string) => void;
  chapters: number[]; handleChapterChange: (v: string) => void;
  verses: number[];
}

export function JournalPromptForm({
  open, onOpenChange, editing, formData, setFormData, saving, handleSave, t,
  books, handleBookChange,
  chapters, handleChapterChange, verses,
}: Props) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>{editing ? t.journal?.editPromptDialog || tt("Edit Journal Prompt") : t.journal?.addPromptDialog || tt("Add Journal Prompt")}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 max-h-[60vh] overflow-y-auto">
          <div className="space-y-2">
            <Label>{t.journal?.promptText || tt("Prompt Text *")}</Label>
            <Textarea placeholder={t.journal?.promptText || tt("Enter your prompt question...")} value={formData.prompt} onChange={(e) => setFormData((p) => ({ ...p, prompt: e.target.value }))} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>{t.journal?.promptCategory || tt("Category")}</Label>
              <Combobox value={formData.category} onChange={category => setFormData(p => ({ ...p, category }))}
                ariaLabel={tt("Category")} placeholder={tt("Category")} width="w-full" clearable={false}
                options={CATEGORIES.filter(item => item.value !== "all").map(({ value }) => ({ value, label: getCategoryLabel(t, value) }))} />
            </div>
            <div className="space-y-2">
              <Label>{t.journal?.displayOrder || tt("Display Order")}</Label>
              <Input type="number" value={formData.order} onChange={(e) => setFormData((p) => ({ ...p, order: parseInt(e.target.value) || 0 }))} />
            </div>
          </div>
          <div className="space-y-2">
            <Label>{t.journal?.descriptionOptional || tt("Description (optional)")}</Label>
            <Input placeholder={tt("Brief description for this prompt...")} value={formData.description} onChange={(e) => setFormData((p) => ({ ...p, description: e.target.value }))} />
          </div>
          <div className="border-t pt-4">
            <Label className="mb-2 block">{t.journal?.scriptureReference || tt("Scripture Reference (optional)")}</Label>
            <div className="grid grid-cols-3 gap-3">
              <div className="space-y-2">
                <Label className="text-xs">{tt("Book")}</Label>
                <Combobox value={formData.bookName} onChange={handleBookChange} ariaLabel={tt("Book")}
                  placeholder={tt("Any book")} searchPlaceholder={tt("Search books...")} width="w-full" clearable={false}
                  options={[{ value: "", label: tt("Any book") }, ...books.map(value => ({ value, label: tt(value) }))]} />
              </div>
              <div className="space-y-2">
                <Label className="text-xs">{tt("Chapter")}</Label>
                <Combobox value={formData.chapter} onChange={handleChapterChange} disabled={!formData.bookName}
                  ariaLabel={tt("Chapter")} placeholder={tt("Any chapter")} width="w-full" clearable={false}
                  options={[{ value: "", label: tt("Any chapter") }, ...chapters.map(chapter => ({ value: String(chapter), label: String(chapter) }))]} />
              </div>
              <div className="space-y-2">
                <Label className="text-xs">{tt("Verse")}</Label>
                <Combobox value={formData.verseNumber} onChange={verseNumber => setFormData(p => ({ ...p, verseNumber }))} disabled={!formData.chapter}
                  ariaLabel={tt("Verse")} placeholder={tt("Any verse")} width="w-full" clearable={false}
                  options={[{ value: "", label: tt("Any verse") }, ...verses.map(verse => ({ value: String(verse), label: String(verse) }))]} />
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Switch checked={formData.isActive} onCheckedChange={(v) => setFormData((p) => ({ ...p, isActive: v }))} />
            <Label>{t.journal?.activeVisible || tt("Active (visible to users)")}</Label>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>{t.common?.cancel || tt("Cancel")}</Button>
          <Button onClick={handleSave} disabled={saving}>
            {saving && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
            {editing ? tt("Update") : tt("Create")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
