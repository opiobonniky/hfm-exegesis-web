import { BookOpen, Bookmark, BookOpenText } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { StrongsVerseTab } from "./StrongsVerseTab";
import { LanguageFilter } from "./LanguageFilter";
import {
  StrongsBrowseTab,
  StrongsFavoritesTab,
} from "./StrongsDictionaryComponents";
import type { StrongsDictionaryPageData } from "../hooks/useStrongsDictionaryPage";
import { tt } from '@/components/languages/hardcodedTranslate';

interface StrongsStudyWorkspaceProps {
  mode: StrongsDictionaryPageData["mode"];
  langFilter: StrongsDictionaryPageData["langFilter"];
  onSetLangFilter: StrongsDictionaryPageData["setLangFilter"];
  onSetMode: StrongsDictionaryPageData["setMode"];
  browseTab: Pick<
    StrongsDictionaryPageData,
    | "passage"
    | "searchQuery"
    | "setSearchQuery"
    | "browseWords"
    | "browseLoading"
    | "browseFailed"
    | "retryBrowse"
    | "browseCount"
    | "browseHasNext"
    | "selectedWord"
    | "isFavorited"
    | "setPassage"
    | "setSelectedWord"
    | "toggleFavorite"
    | "loadMoreBrowse"
  >;
  favoritesTab: Pick<
    StrongsDictionaryPageData,
    | "favorites"
    | "selectedWord"
    | "isFavorited"
    | "setSelectedWord"
    | "toggleFavorite"
  >;
}

export function StrongsStudyWorkspace({
  mode,
  langFilter,
  onSetLangFilter,
  onSetMode,
  browseTab,
  favoritesTab,
}: StrongsStudyWorkspaceProps) {
  return (
    <section className="prologue-paper">
        <Tabs
          value={mode}
          onValueChange={(value) => onSetMode(value as StrongsDictionaryPageData["mode"])}
        >
          <TabsList className="strongs-tabs" aria-label={tt("Study tools")}>
            <TabsTrigger value="browse">
              <BookOpen className="h-4 w-4" />{tt("Browse")}</TabsTrigger>
            <TabsTrigger value="verse">
              <BookOpenText className="h-4 w-4" />{tt("Verse Study")}</TabsTrigger>
            <TabsTrigger value="favorites" className="gap-2 py-2.5">
              <Bookmark className="h-4 w-4" />{tt("Saved")}</TabsTrigger>
          </TabsList>
          <TabsContent value="browse" className="mt-5">
            <StrongsBrowseTab
              searchQuery={browseTab.searchQuery}
              onSetSearchQuery={browseTab.setSearchQuery}
              passage={browseTab.passage}
              browseWords={browseTab.browseWords}
              browseLoading={browseTab.browseLoading}
              browseFailed={browseTab.browseFailed}
              onRetry={browseTab.retryBrowse}
              browseCount={browseTab.browseCount}
              browseHasNext={browseTab.browseHasNext}
              languageFilter={<LanguageFilter value={langFilter} onChange={onSetLangFilter} />}
              selectedWord={browseTab.selectedWord}
              isFavorited={browseTab.isFavorited}
              onSetPassage={browseTab.setPassage}
              onSetSelectedWord={browseTab.setSelectedWord}
              onToggleFavorite={browseTab.toggleFavorite}
              onLoadMore={browseTab.loadMoreBrowse}
            />
          </TabsContent>
          <TabsContent value="verse" className="mt-5">
            <StrongsVerseTab />
          </TabsContent>
          <TabsContent value="favorites" className="mt-5">
            <StrongsFavoritesTab
              favorites={favoritesTab.favorites}
              selectedWord={favoritesTab.selectedWord}
              isFavorited={favoritesTab.isFavorited}
              onSetSelectedWord={favoritesTab.setSelectedWord}
              onToggleFavorite={favoritesTab.toggleFavorite}
            />
          </TabsContent>
        </Tabs>
    </section>
  );
}
