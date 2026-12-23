import { useEffect, useState } from "react";
import { searchBooks } from "../api/googleBooks";
import { useDebounce } from "../hooks/useDebounce";
import BookCard from "../components/BookCard";
import type { BookSummary } from "../types/book";

export default function SearchPage() {
  const [query, setQuery] = useState("");
  const [books, setBooks] = useState<BookSummary[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const debouncedQuery = useDebounce(query.trim(), 500);

  useEffect(() => {
    if (!debouncedQuery) {
      setBooks([]);
      setError(null);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setError(null);

    searchBooks(debouncedQuery)
      .then((result) => {
        if (!cancelled) setBooks(result);
      })
      .catch((e: Error) => {
        if (!cancelled) setError(e.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [debouncedQuery]);

  return (
    <main className="page">
      <h1>我的讀書紀錄</h1>
      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="搜尋書名或作者"
        aria-label="搜尋書籍"
      />

      {loading && <p>搜尋中…</p>}
      {error && <p role="alert">{error}</p>}
      {!loading && !error && debouncedQuery && books.length === 0 && (
        <p>找不到相關的書</p>
      )}

      <ul className="book-list">
        {books.map((book) => (
          <BookCard key={book.id} book={book} />
        ))}
      </ul>
    </main>
  );
}