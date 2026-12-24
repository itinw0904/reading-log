import { useState } from "react";
import SearchPage from "./pages/SearchPage";
import LibraryPage from "./pages/LibraryPage";
import { useLibrary } from "./hooks/useLibrary";
import "./App.css";

type Page = "search" | "library";

export default function App() {
  const [page, setPage] = useState<Page>("search");
  const { library, setStatus, removeBook, updateNote } = useLibrary();

  return (
    <>
      <nav className="nav">
        <button type="button" aria-current={page === "search"} onClick={() => setPage("search")}>
          搜尋
        </button>
        <button type="button" aria-current={page === "library"} onClick={() => setPage("library")}>
          我的書單（{library.length}）
        </button>
      </nav>

      {page === "search" ? (
        <SearchPage library={library} onChangeStatus={setStatus} />
      ) : (
        <LibraryPage
          library={library}
          onChangeStatus={setStatus}
          onRemove={removeBook}
          onUpdateNote={updateNote}
        />
      )}

      <footer className="footer">書籍資料來源：Google Books</footer>
    </>
  );
}