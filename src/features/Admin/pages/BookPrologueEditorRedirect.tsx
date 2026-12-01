// Legacy add/edit URLs now share one editor page. Keep old bookmarks working by
// forwarding the book name through router state instead of the path.
import { Navigate, useParams } from "react-router-dom";

export default function BookPrologueEditorRedirect() {
  const { bookName } = useParams<{ bookName?: string }>();
  return (
    <Navigate
      to="/admin/book-prologue"
      replace
      state={bookName ? { bookName: decodeURIComponent(bookName) } : undefined}
    />
  );
}
