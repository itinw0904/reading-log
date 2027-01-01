import { lazy, Suspense, useEffect, useState } from "react";
import BackToTop from "../components/BackToTop";
import BookCard from "../components/BookCard";
import CategoryGroups from "../components/CategoryGroups";
import EmptyState from "../components/EmptyState";
import PageTitle from "../components/PageTitle";
import ReviewReader from "../components/ReviewReader";
import { giftBooks, openBookYellow } from "../assets/illustrations";
import { fetchPublicLibrary } from "../lib/publicLibrary";
import { SORT_LABELS, viewBooks } from "../utils/library";
import type { SortKey } from "../utils/library";
import { STATUS_LABELS } from "../types/book";
import type { LibraryBook, ReadingStatus } from "../types/book";

const StatsPage = lazy(() => import("./StatsPage"));

type Filter = ReadingStatus | "all";
type Page = "library" | "stats";

function formatDate(iso: string): string {
  // 例如 2026/12/03
  return new Date(iso)
    .toLocaleDateString("en-CA", {
      timeZone: "Asia/Taipei",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    })
    .replaceAll("-", "/");
}

/** 一般讀者看到的瀏覽模式：只有公開的書、心得與摘錄，沒有任何編輯功能。 */
export default function PublicView({ slug }: { slug: string }) {
  const [library, setLibrary] = useState<LibraryBook[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState<Page>("library");
  // null = 還沒自己選：預設看「已讀」，但如果一本已讀的都沒有就看全部
  const [picked, setPicked] = useState<Filter | null>(null);
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<SortKey>("finished");

  // 分頁標題與「加入主畫面」的名稱：讀者看到的是「{代號}的書櫃」
  useEffect(() => {
    const name = `${slug}的書櫃`;
    const meta = document.querySelector<HTMLMetaElement>('meta[name="apple-mobile-web-app-title"]');
    const oldTitle = document.title;
    const oldMeta = meta?.content;
    // 分頁小圖示：讀者畫面用禮物書，我的書櫃維持原本的兩本書
    const icon = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
    const oldIcon = icon?.href;
    document.title = name;
    if (meta) meta.content = name;
    if (icon) icon.href = "/icons/favicon-gift-48.png?v=3";
    return () => {
      document.title = oldTitle;
      if (meta && oldMeta !== undefined) meta.content = oldMeta;
      if (icon && oldIcon !== undefined) icon.href = oldIcon;
    };
  }, [slug]);

  useEffect(() => {
    let cancelled = false;
    fetchPublicLibrary(slug)
      .then((books) => !cancelled && setLibrary(books))
      .catch(
        (err: unknown) =>
          !cancelled &&
          setError(err instanceof Error ? err.message : "讀取失敗"),
      );
    return () => {
      cancelled = true;
    };
  }, [slug]);

  const filter: Filter =
    picked ?? (library?.some((b) => b.status === "done") ? "done" : "all");

  const isFiltered = filter !== "all" || query.trim() !== "";
  const books = library
    ? viewBooks(library, { status: filter, query, tag: null, sort })
    : [];

  return (
    <>
      <nav className="nav">
        <button
          type="button"
          aria-current={page === "library"}
          onClick={() => setPage("library")}
        >
          書櫃{library ? `（${library.length}）` : ""}
        </button>
        <button
          type="button"
          aria-current={page === "stats"}
          onClick={() => setPage("stats")}
        >
          統計
        </button>
      </nav>

      {error && (
        <main className="page">
          <p role="alert">{error}</p>
        </main>
      )}
      {!error && library === null && (
        <main className="page">
          <p>載入中…</p>
        </main>
      )}

      {library && page === "library" && (
        <main className="page page--center">
          <PageTitle icon={giftBooks}>{slug} 的書櫃</PageTitle>

          {library.length === 0 ? (
            <EmptyState image={openBookYellow}>這裡還沒有公開的書。</EmptyState>
          ) : (
            <>
              <div className="filters">
                {(["all", "want", "reading", "done"] as const).map((f) => (
                  <button
                    key={f}
                    type="button"
                    className={f === filter ? "active" : ""}
                    onClick={() => setPicked(f)}
                  >
                    {f === "all" ? "全部" : STATUS_LABELS[f]}
                  </button>
                ))}
              </div>
              <div className="library-tools">
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="搜尋書名、作者"
                  aria-label="搜尋書櫃"
                />
                <select value={sort} onChange={(e) => setSort(e.target.value as SortKey)} aria-label="排序方式">
                  {(Object.keys(SORT_LABELS) as SortKey[]).map((k) => (
                    <option key={k} value={k}>
                      排序：{SORT_LABELS[k]}
                    </option>
                  ))}
                </select>
              </div>
              {isFiltered && (
                <p className="library-count">
                  顯示 {books.length} / {library.length} 本
                  <button
                    type="button"
                    onClick={() => {
                      setPicked("all");
                      setQuery("");
                    }}
                  >
                    清除條件
                  </button>
                </p>
              )}
              {books.length === 0 && <p>沒有符合條件的書。</p>}
              <CategoryGroups
                books={books}
                renderBook={(book) => (
                  <BookCard
                    key={book.id}
                    book={book}
                    status={book.status}
                    belowAuthors={<ReviewReader book={book} />}
                  >
                    {book.status === "done" && book.finishedAt && (
                      <p className="public-date">
                        完讀日期：{formatDate(book.finishedAt)}
                      </p>
                    )}
                  </BookCard>
                )}
              />
            </>
          )}
        </main>
      )}

      {library && page === "stats" && (
        <Suspense
          fallback={
            <main className="page">
              <p>載入中…</p>
            </main>
          }
        >
          <StatsPage library={library} />
        </Suspense>
      )}

      <footer className="footer">
        書籍資料來源：
        <a href="https://books.google.com/" target="_blank" rel="noreferrer">
          Google Books
        </a>
      </footer>
      <BackToTop />
    </>
  );
}
