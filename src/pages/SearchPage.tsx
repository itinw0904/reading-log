import { useEffect, useState } from "react";
import { searchBooks } from "../api/googleBooks";
import { useDebounce } from "../hooks/useDebounce";
import BookCard from "../components/BookCard";
import ManualBookForm from "../components/ManualBookForm";
import PageTitle from "../components/PageTitle";
import arcBooks from "../assets/arc-books.png";
import type { BookSummary, LibraryBook, ReadingStatus } from "../types/book";

interface Props {
  library: LibraryBook[];
  onChangeStatus: (book: BookSummary, status: ReadingStatus) => void;
}

interface SearchResult {
  query: string;
  books: BookSummary[];
  error: string | null;
}

export default function SearchPage({ library, onChangeStatus }: Props) {
  const [query, setQuery] = useState("");
  const [result, setResult] = useState<SearchResult | null>(null);
  const [showForm, setShowForm] = useState(false);
  const debouncedQuery = useDebounce(query.trim(), 500);

  useEffect(() => {
    if (!debouncedQuery) return;

    let cancelled = false;

    searchBooks(debouncedQuery)
      .then((books) => {
        if (!cancelled) setResult({ query: debouncedQuery, books, error: null });
      })
      .catch((e: Error) => {
        if (!cancelled) setResult({ query: debouncedQuery, books: [], error: e.message });
      });

    return () => {
      cancelled = true;
    };
  }, [debouncedQuery]);

  const current = result && result.query === debouncedQuery ? result : null;
  const loading = debouncedQuery !== "" && current === null;
  const books = current?.books ?? [];
  const error = current?.error ?? null;

  return (
    <main className="page">
      <PageTitle icon={arcBooks}>我的讀書紀錄</PageTitle>
      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="搜尋書名或作者"
        aria-label="搜尋書籍"
      />

      <button
        type="button"
        className="manual-toggle"
        aria-expanded={showForm}
        onClick={() => setShowForm((v) => !v)}
      >
        {showForm ? "收起手動新增" : "找不到書？手動新增"}
      </button>
      {showForm && <ManualBookForm onAdd={onChangeStatus} />}

      {loading && <p>搜尋中…</p>}
      {error && <p role="alert">{error}</p>}
      {current && !error && books.length === 0 && <p>找不到相關的書</p>}

      <ul className="book-list">
        {books.map((book) => (
          <BookCard
            key={book.id}
            book={book}
            status={library.find((b) => b.id === book.id)?.status}
            onChangeStatus={(status) => onChangeStatus(book, status)}
          />
        ))}
      </ul>
    </main>
  );
}
