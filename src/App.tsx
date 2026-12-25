import { useState } from "react";
import SearchPage from "./pages/SearchPage";
import LibraryPage from "./pages/LibraryPage";
import StatsPage from "./pages/StatsPage";
import { useLibrary } from "./hooks/useLibrary";
import "./App.css";

type Page = "search" | "library" | "stats";

export default function App() {
  const [page, setPage] = useState<Page>("search");
  const { library, setStatus, removeBook, updateNote, setFinishedAt, importBooks } =
    useLibrary();

  return (
    <>
      <nav className="nav">
        <button type="button" aria-current={page === "search"} onClick={() => setPage("search")}>
          搜尋
        </button>
        <button type="button" aria-current={page === "library"} onClick={() => setPage("library")}>
          我的書單（{library.length}）
        </button>
        <button type="button" aria-current={page === "stats"} onClick={() => setPage("stats")}>
          統計
        </button>
      </nav>

      {page === "search" && <SearchPage library={library} onChangeStatus={setStatus} />}
      {page === "library" && (
        <LibraryPage
          library={library}
          onChangeStatus={setStatus}
          onRemove={removeBook}
          onUpdateNote={updateNote}
          onUpdateFinishedAt={setFinishedAt}
          onImport={importBooks}
        />
      )}
      {page === "stats" && <StatsPage library={library} />}

      <footer className="footer">書籍資料來源：Google Books</footer>
    </>
  );
}
