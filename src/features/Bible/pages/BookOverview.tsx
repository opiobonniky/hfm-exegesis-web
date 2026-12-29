// BookOverview — displays prologue/introduction for a Bible book
import { useBookOverview } from "../hooks/useBookOverview";
import BookOverviewHeader from "../components/BookOverviewHeader";
import BookOverviewContent from "../components/BookOverviewContent";
import BookOverviewLoading from "../components/BookOverviewLoading";
import BookOverviewEmpty from "../components/BookOverviewEmpty";
import BookOverviewStartCTA from "../components/BookOverviewStartCTA";
import '../theme/bookOverview.css';

export default function BookOverview() {
  const { data, actions } = useBookOverview();
  const {
    bookName,
    prologue,
    loading,
    resumeChapter,
    designation,
    testamentLabel,
    hasReturnUrl,
    onStartReading,
    onBack,
  } = { ...data, ...actions };

  return (
    <div className="book-prologue-view consumer-book-overview h-full flex flex-col">
      <BookOverviewHeader bookName={bookName} onBack={onBack} />

      <main className="flex-1 min-h-0 overflow-y-auto">
        {loading ? (
          <BookOverviewLoading />
        ) : prologue ? (
          <BookOverviewContent
            key={bookName}
            bookName={bookName}
            prologue={prologue}
            designation={designation}
            testamentLabel={testamentLabel}
          />
        ) : (
          <BookOverviewEmpty />
        )}
      </main>

      {!data.fromChapters && <BookOverviewStartCTA onStart={onStartReading} resumeChapter={resumeChapter} hasReturnUrl={hasReturnUrl} />}
    </div>
  );
}
