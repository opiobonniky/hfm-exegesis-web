import { useStrongsDictionaryPage } from "../hooks/useStrongsDictionaryPage";
import {
  StrongsDictionaryShell,
  StrongsHeader,
  StrongsSelectionPanel,
  StrongsStudyGrid,
  StrongsStudyWorkspace,
} from "../components";

export default function StrongsDictionaryPage() {
  const { data, actions } = useStrongsDictionaryPage();
  const p = { ...data, ...actions };

  return (
    <StrongsDictionaryShell onBack={p.goBack} onRefresh={p.mode === "verse" ? undefined : p.refresh}
      refreshing={p.browseLoading}>
      <StrongsHeader />
      <StrongsStudyGrid>
        <StrongsStudyWorkspace
          mode={p.mode}
          langFilter={p.langFilter}
          onSetLangFilter={p.setLangFilter}
          onSetMode={p.setMode}
          browseTab={{
            searchQuery: p.searchQuery,
            setSearchQuery: p.setSearchQuery,
            passage: p.passage,
            browseWords: p.browseWords,
            browseLoading: p.browseLoading,
            browseFailed: p.browseFailed,
            retryBrowse: p.retryBrowse,
            browseCount: p.browseCount,
            browseHasNext: p.browseHasNext,
            selectedWord: p.selectedWord,
            isFavorited: p.isFavorited,
            setPassage: p.setPassage,
            setSelectedWord: p.setSelectedWord,
            toggleFavorite: p.toggleFavorite,
            loadMoreBrowse: p.loadMoreBrowse,
          }}
          favoritesTab={{
            favorites: p.favorites,
            selectedWord: p.selectedWord,
            isFavorited: p.isFavorited,
            setSelectedWord: p.setSelectedWord,
            toggleFavorite: p.toggleFavorite,
          }}
        />
        <StrongsSelectionPanel
          selectedWord={p.selectedWord}
          isFavorited={p.isFavorited}
          onToggleFavorite={p.toggleFavorite}
          onClose={() => p.setSelectedWord(null)}
        />
      </StrongsStudyGrid>
    </StrongsDictionaryShell>
  );
}
