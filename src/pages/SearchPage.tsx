import { lazy, Suspense, useEffect, useId, useState } from "react";
import { searchBooks } from "../api/googleBooks";
import { categoryLabel, normalizeCategory } from "../utils/category";
import { useDebounce } from "../hooks/useDebounce";
import BookCard from "../components/BookCard";
import ManualBookForm from "../components/ManualBookForm";
import PageTitle from "../components/PageTitle";
import { normalizeIsbn } from "../utils/isbn";
import { usedCategories } from "../utils/library";
import { arcBooks } from "../assets/illustrations";
import type { BookSummary, LibraryBook, ReadingStatus } from "../types/book";

// 掃描元件連同條碼函式庫，點「掃條碼」時才載入
const BarcodeScanner = lazy(() => import("../components/BarcodeScanner"));

interface Props {
  library: LibraryBook[];
  onChangeStatus: (book: BookSummary, status: ReadingStatus) => void;
}

interface SearchResult {
  query: string;
  books: BookSummary[];
  error: string | null;
}

/** 一筆搜尋結果：加入書櫃前可以先自己輸入分類（預設帶入 Google Books 的分類）。 */
function SearchResult({
  book,
  status,
  onAdd,
  categorySuggestions,
}: {
  book: BookSummary;
  status: ReadingStatus | undefined;
  onAdd: (book: BookSummary, status: ReadingStatus) => void;
  categorySuggestions: string[];
}) {
  const initial = book.categories?.[0] ? categoryLabel(book.categories[0]) : "";
  const [category, setCategory] = useState(initial);
  const listId = useId();

  function handleChange(next: ReadingStatus) {
    const typed = normalizeCategory(category);
    // 沒改過就沿用原本的分類；改過（包含清空）就用輸入的
    const categories = typed === initial ? book.categories : typed ? [typed] : undefined;
    onAdd({ ...book, categories }, next);
  }

  return (
    <BookCard book={book} status={status} onChangeStatus={handleChange}>
      {!status && (
        <label className="search-category">
          分類（選填，自己輸入）
          <input
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            list={listId}
            maxLength={20}
            placeholder="例如：小說"
          />
          <datalist id={listId}>
            {categorySuggestions.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
        </label>
      )}
    </BookCard>
  );
}

export default function SearchPage({ library, onChangeStatus }: Props) {
  const categorySuggestions = usedCategories(library);
  const [query, setQuery] = useState("");
  const [result, setResult] = useState<SearchResult | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [scanning, setScanning] = useState(false);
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
    <main className="page page--search">
      <PageTitle icon={arcBooks}>我的讀書紀錄</PageTitle>
      <div className="search-row">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="搜尋書名、作者或 ISBN"
          aria-label="搜尋書籍"
        />
      </div>
      {scanning && (
        <Suspense fallback={null}>
          <BarcodeScanner
            onDetect={(isbn) => {
              setQuery(isbn);
              setScanning(false);
            }}
            onClose={() => setScanning(false)}
          />
        </Suspense>
      )}

      <div className="search-links">
        <button type="button" className="scan-btn" onClick={() => setScanning(true)}>
          掃條碼
        </button>
        <button
          type="button"
          className="manual-toggle"
          aria-expanded={showForm}
          onClick={() => setShowForm((v) => !v)}
        >
          {showForm ? "收起手動新增" : "找不到書？手動新增"}
        </button>
      </div>
      {showForm && <ManualBookForm onAdd={onChangeStatus} categorySuggestions={categorySuggestions} />}

      {loading && <p>搜尋中…</p>}
      {error && <p role="alert">{error}</p>}
      {current && !error && books.length === 0 && (
        <p>
          {normalizeIsbn(debouncedQuery)
            ? "找不到這個 ISBN 的書（Google Books 可能沒有收錄），可以改用書名搜尋，或手動新增。"
            : "找不到相關的書"}
        </p>
      )}

      <ul className="book-list">
        {books.map((book) => (
          <SearchResult
            key={book.id}
            book={book}
            status={library.find((b) => b.id === book.id)?.status}
            onAdd={onChangeStatus}
            categorySuggestions={categorySuggestions}
          />
        ))}
      </ul>
    </main>
  );
}
