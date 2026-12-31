import type { MutableRefObject, ReactNode, RefObject } from "react";
import type { LucideIcon } from "lucide-react";
import type { ChapterHeading } from "@/services/bibleApi";
import type {
  AudioPlayerActions,
  AudioPlayerState,
} from "@/hooks/useAudioPlayer";

// ─── Bible Types ───────────────────────────────────────────────────────────────

export interface BookInfo {
  abbreviation: string;
  name: string;
  testament: "OT" | "NT";
  chapters: number;
  group: string;
}

export interface BibleVersion {
  id: string;
  abbreviation: string;
  name: string;
  language: string;
  isAvailable: boolean;
}

export interface BibleChapter {
  book: string;
  chapter: number;
  verses: BibleVerse[];
}

export interface BibleVerse {
  verse: number;
  text: string;
}

export interface Highlight {
  id: number;
  verseNumber: number;
  colorId: number;
  note?: string;
  createdOn: string;
}

export interface Note {
  id: number;
  verseNumber: number;
  note: string;
}

export interface Favorite {
  id: number;
  verseNumber: number;
  createdOn: string;
}

export interface ReadHistoryItem {
  book: string;
  chapter: number;
  lastRead: string;
}

export interface VerseExplanation {
  id?: number;
  bookName: string;
  chapter: number;
  verseNumber: number;
  explanation: string;
  learnMore: string;
  bibleVersion?: string;
  updatedOn?: string;
}

export interface Resource {
  id: string;
  title: string;
  description: string;
  type: "article" | "video" | "commentary";
  url?: string;
  source?: string;
}

export interface Translation {
  id: string;
  name: string;
  abbreviation: string;
}

export type ActivityType = "all" | "highlights" | "notes" | "favorites" | "history";
export type VerseActionTarget = {
  book: string;
  chapter: number;
  verse: number;
  verseEnd?: number;
  text: string;
};

export type LabStage = "look" | "listen" | "learn" | "abide" | "apply";

export interface TranslationOption {
  id: string;
  name: string;
  language?: string;
  copyright?: string;
  isFree?: boolean;
  license?: string | null;
  attribution?: string | null;
  source?: string | null;
  redistributable?: boolean;
}

export interface ChapterData {
  copyright?: string;
  fumsToken?: string;
  book: string;
  language?: string;
  chapter: number;
  verses: { verse: number; text: string }[];
  testament: string;
}

export interface ReaderHighlight {
  colorId: number;
  note?: string;
}

export interface ExplanationWordStudy {
  alignment?: string;
  word?: string;
  surfaceText?: string | null;
  displaySurfaceText?: string;
  surfaceTextGloss?: string;
  surfaceTextOriginal?: string;
  strongs?: string | { strongsId?: string; originalWord?: string | null; transliteration?: string | null } | null;
  strongsId?: string | null;
  strongsIds?: string[];
  customDefinition?: string;
  definition?: string;
}

export interface ExplanationCrossReference {
  bookName: string;
  chapter: number | string;
  verseNumber: number | string;
  verseEnd?: number | string | null;
  referenceText?: string | null;
  commentary?: string | null;
}

export interface VerseExplanationData {
  bibleVersion?: string;
  verseText?: string;
  generation?: { method: string; sourceVersion: string };
  exegesis?: { explanationText?: string | null; applicationText?: string | null } | null;
  studyMetadata?: {
    introduction?: string | null;
    backgroundAuthor?: string | null;
    backgroundBook?: string | null;
    backgroundContext?: string | null;
    finalThoughts?: string | null;
    takeaways?: string | string[] | null;
  } | null;
  verseIntroduction?: string;
  explanation?: string;
  application?: string;
  backgroundAuthor?: string;
  backgroundBook?: string;
  backgroundContext?: string;
  wordStudies?: string | ExplanationWordStudy[];
  practicalApplications?: string;
  keyThemes?: string;
  crossReferences?: string | Array<string | ExplanationCrossReference>;
  practicalApps?: Array<{ applicationText?: string | null }>;
  themes?: Array<{ themeName?: string | null }>;
  learnMore?: string;
  finalThoughts?: string;
  takeaways?: string | string[];
}

export interface VerseExplanationDrawerProps {
  introOnly?: boolean;
  open: boolean;
  onClose: () => void;
  bookName: string;
  chapter: number;
  verse: number;
  isRtl: boolean;
  title: string;
  loadingLabel: string;
  closeLabel: string;
  loading: boolean;
  explanation: VerseExplanationData | null;
}

export interface EditNoteDialogProps {
  open: boolean;
  mode?: "create" | "edit";
  verseRef?: string;
  text: string;
  saving: boolean;
  deleting?: boolean;
  onTextChange: (value: string) => void;
  onSave: () => void;
  onClose: () => void;
  onDelete?: () => void;
}

export interface ActionButtonProps {
  icon: LucideIcon;
  title: string;
  description?: string;
  onClick: () => void;
  tone?: VerseActionTone;
  /**
   * How many entries this action leads to, when known. Rendered as a badge.
   * Actions whose section is empty are filtered out by the caller before
   * render, so there is no disabled state here.
   */
  count?: number | null;
}

export type VerseActionTone =
  | "primary"
  | "info"
  | "success"
  | "warning"
  | "accent";

export interface ActionSectionProps {
  title: string;
  children: ReactNode;
}

export interface LabStageItemProps {
  index: number;
  title: string;
  description: string;
  onClick: () => void;
}

export interface VerseActionSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  target: VerseActionTarget | null;
  isRtl: boolean;
  labels: Record<string, string>;
  onStartLab: (stage: LabStage) => void;
  onListen: () => void;
  onHighlight: () => void;
  onNote: () => void;
  onJournal: () => void;
  onFavorite: () => void;
  onSearch: () => void;
  onShare: () => void;
  onCopy: () => void;
}

export type HeadingsByChapter = Record<string, ChapterHeading[]>;

export type BibleTestament = "Old" | "New";

export interface BibleSelectionBook {
  displayName?: string;
  bookNumber: number;
  bookName: string;
  maxChapter: number;
  testament: BibleTestament;
}

export interface BibleBookSelectionProps {
  books: BibleSelectionBook[];
  tabs: Array<{ value: BibleTestament; label: string; count: number }>;
  activeTestament: BibleTestament;
  selectedBook: string | null;
  searchQuery: string;
  isFiltering: boolean;
  isRtl: boolean;
  title: string;
  subtitle: string;
  searchPlaceholder: string;
  noResultsLabel: string;
  currentBookLabel: string;
  backLabel: string;
  onBack: () => void;
  onSearchChange: (query: string) => void;
  onClearSearch: () => void;
  onTestamentChange: (testament: BibleTestament) => void;
  onSelectBook: (bookName: string) => void;
}

export interface BibleChapterSelectionProps {
  chapters: number[];
  currentChapter: number;
  isRtl: boolean;
  title: string;
  subtitle: string;
  summaryLabel: string;
  totalLabel: string;
  chapterLabel: string;
  selectBookLabel: string;
  backLabel: string;
  onBack: () => void;
  onSelectBook: () => void;
  onSelectChapter: (chapter: number) => void;
}

export interface BibleReaderHeaderProps {
  bookName: string;
  chapter: number;
  backLabel: string;
  selectBookLabel: string;
  selectChapterLabel: string;
  searchLabel: string;
  listenLabel: string;
  stopLabel: string;
  isRtl: boolean;
  audioActive: boolean;
  translations: TranslationOption[];
  selectedTranslationId: string;
  translationOpen: boolean;
  fontSize: number;
  onBack: () => void;
  onSelectBook: () => void;
  onSelectChapter: () => void;
  onAudioToggle: () => void;
  onTranslationSelect: (id: string) => void;
  onTranslationOpenChange: (open: boolean) => void;
  onFontSizeChange: (size: number) => void;
  onSearch: () => void;
}

export interface BibleReaderBodyProps {
  scrollRef: RefObject<HTMLDivElement>;
  fontSize: number;
  selectedBook: string;
  selectedChapter: number;
  chapters: ChapterData[];
  headingsByChapter?: HeadingsByChapter;
  audioVerseKey?: string | null;
  selectedVerses: string[];
  highlights: Record<string, ReaderHighlight>;
  favorites: Set<string>;
  verseNotes: Record<string, string>;
  /**
   * True while a verse overlay (action sheet, explanation drawer, note or
   * highlight dialog) is open. The floating verse toolbar is hidden then, so it
   * never floats on top of — or behind — the panel covering the same verse.
   */
  verseToolbarHidden: boolean;
  chapterRefs: MutableRefObject<Record<string, HTMLDivElement>>;
  verseRefs: MutableRefObject<Record<string, HTMLSpanElement | null>>;
  loading: boolean;
  loadError: string | null;
  loadingMore: boolean;
  hasMore: boolean;
  loadMoreRef: RefObject<HTMLDivElement>;
  audioActive: boolean;
  audioState: AudioPlayerState;
  audioActions: AudioPlayerActions;
  hasSelection: boolean;
  selectedVerseCount: number;
  canGoPrev: boolean;
  canGoNext: boolean;
  onFontSizeChange: (size: number) => void;
  onToggleVerse: (key: string) => void;
  onToggleHighlight: (
    book: string,
    chapter: number,
    verse: number,
    colorId: number,
  ) => void;
  onToggleFavorite: (book: string, chapter: number, verse: number) => void;
  arrival: VerseArrival | null;
  onStudyAction: (action: VerseStudyAction, book: string, chapter: number, verse: number) => void;
  onExplainVerse: (book: string, chapter: number, verse: number) => void;
  onOpenVerseActions: (book: string, chapter: number, verse: number) => void;
  onRetryLoad: () => void;
  onLoadMore: () => void;
  onMultiHighlight: () => void;
  onMultiNote: () => void;
  onMultiFavorite: () => void;
  onMultiCopy: () => void;
  onMultiShare: () => void;
  onMultiListen: () => void;
  onMultiClear: () => void;
  onPrev: () => void;
  onNext: () => void;
  onScrollTop: () => void;
  onScrollBottom: () => void;
  onBookmark: () => void;
  onAudioToggle: () => void;
  onMore: () => void;
}

export interface AudioControlBarProps {
  audioState: AudioPlayerState;
  audioActions: AudioPlayerActions;
  bookName: string;
  chapter: number;
}

export interface ApiBaseUrlIndicatorProps {
  apiBaseUrl: string;
  visible: boolean;
}

export type VerseStudyAction = "intro" | "explain" | "concordance" | "lab" | "journal" | "more";
export type VerseArrival = { chapterKey: string; first: number; last: number; labContext: boolean };
