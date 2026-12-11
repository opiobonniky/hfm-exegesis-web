import { useBookOverview } from "../hooks/useBookOverview";
import BookOverviewContent from "./BookOverviewContent";
import BookOverviewLoading from "./BookOverviewLoading";
import BookOverviewEmpty from "./BookOverviewEmpty";
import "../theme/bookOverview.css";

export default function ChapterPickerOverview({ book }: { book: string }) {
  const { data } = useBookOverview(book);
  return <div className="consumer-book-overview book-prologue-view">
    {data.loading ? <BookOverviewLoading /> : data.prologue ?
      <BookOverviewContent bookName={book} prologue={data.prologue}
        designation={data.designation} testamentLabel={data.testamentLabel} /> :
      <BookOverviewEmpty />}
  </div>;
}
