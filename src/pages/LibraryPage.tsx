import { useEffect, useRef, useState } from "react";
import type { ChangeEvent } from "react";
import BookCard from "../components/BookCard";
import FinishedDate from "../components/FinishedDate";
import EmptyState from "../components/EmptyState";
import PageTitle from "../components/PageTitle";
import UndoToast from "../components/UndoToast";
import ReviewEditor from "../components/ReviewEditor";
import ReviewReader from "../components/ReviewReader";
import ShareToggle from "../components/ShareToggle";
import SharePanel from "../components/SharePanel";
import { openBookYellow, twoBooks } from "../assets/illustrations";
import { downloadBackup, parseBackup } from "../utils/backup";
import CategoryGroups from "../components/CategoryGroups";
import { SORT_LABELS, categoryOrder, usedCategories, viewBooks } from "../utils/library";
import type { SortKey } from "../utils/library";
import { STATUS_LABELS } from "../types/book";
import type { BookSummary, LibraryBook, ReadingStatus } from "../types/book";

type Filter = ReadingStatus | "all";

interface Props {
  library: LibraryBook[];
  onChangeStatus: (book: BookSummary, status: ReadingStatus) => void;
  onRemove: (id: string) => void;
  onRestore: (book: LibraryBook, index: number) => void;
  onUpdateReview: (id: string, review: { note?: string; highlights?: string }) => void;
  onUpdateFinishedAt: (id: string, finishedAt: string) => void;
  onChangeCover: (id: string, dataUrl: string) => void;
  onEditInfo: (id: string, info: { title: string; authors: string[]; categories?: string[] }) => void;
  onSetCategoryOrder: (labels: string[]) => void;
  onImport: (books: LibraryBook[]) => void;
  /** 登入後才有：設定公開的書與專屬網址 */
  userId?: string;
  onSetPublic: (id: string, isPublic: boolean) => void;
  onSetAllPublic: (isPublic: boolean) => void;
}

export default function LibraryPage({
  library,
  onChangeStatus,
  onRemove,
  onRestore,
  onUpdateReview,
  onUpdateFinishedAt,
  onChangeCover,
  onEditInfo,
  onSetCategoryOrder,
  onImport,
  userId,
  onSetPublic,
  onSetAllPublic,
}: Props) {
  // 沒點過分類時，預設看「已讀」；書櫃裡還沒有已讀的書就看全部。
  const [picked, setFilter] = useState<Filter | null>(null);
  const filter: Filter = picked ?? (library.some((b) => b.status === "done") ? "done" : "all");
  const fileRef = useRef<HTMLInputElement>(null);
  const [backupMsg, setBackupMsg] = useState<{ text: string; error: boolean } | null>(null);
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<SortKey>("added");
  const books = viewBooks(library, { status: filter, query, tag: null, sort });
  const categorySuggestions = usedCategories(library);
  const isFiltered = filter !== "all" || query.trim() !== "";

  // 剛移除的書：顯示幾秒鐘的「復原」提示
  const [removed, setRemoved] = useState<{ book: LibraryBook; index: number } | null>(null);

  useEffect(() => {
    if (!removed) return;
    const timer = setTimeout(() => setRemoved(null), 6000);
    return () => clearTimeout(timer);
  }, [removed]);

  function handleRemove(book: LibraryBook) {
    setRemoved({ book, index: library.findIndex((b) => b.id === book.id) });
    onRemove(book.id);
  }

  function handleUndo() {
    if (!removed) return;
    onRestore(removed.book, removed.index);
    setRemoved(null);
  }

  function clearFilters() {
    setFilter("all");
    setQuery("");
  }

  async function handleFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      const imported = parseBackup(await file.text());
      const ids = new Set(library.map((b) => b.id));
      const added = imported.filter((b) => !ids.has(b.id)).length;
      onImport(imported);
      setBackupMsg({
        text: `匯入完成：新增 ${added} 本，${imported.length - added} 本已在書櫃中而略過。`,
        error: false,
      });
    } catch (err) {
      setBackupMsg({ text: err instanceof Error ? err.message : "匯入失敗", error: true });
    }
  }

  return (
    <main className="page page--center">
      <PageTitle icon={twoBooks}>我的書櫃</PageTitle>

      <div className="filters">
        {(["all", "want", "reading", "done"] as const).map((f) => (
          <button
            key={f}
            type="button"
            className={f === filter ? "active" : ""}
            onClick={() => setFilter(f)}
          >
            {f === "all" ? "全部" : STATUS_LABELS[f]}
          </button>
        ))}
      </div>

      {library.length > 0 && (
        <div className="library-tools">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="搜尋書名、作者"
            aria-label="搜尋我的書櫃"
          />
          <select value={sort} onChange={(e) => setSort(e.target.value as SortKey)} aria-label="排序方式">
            {(Object.keys(SORT_LABELS) as SortKey[]).map((k) => (
              <option key={k} value={k}>
                排序：{SORT_LABELS[k]}
              </option>
            ))}
          </select>
        </div>
      )}

      {isFiltered && library.length > 0 && (
        <p className="library-count">
          顯示 {books.length} / {library.length} 本
          <button type="button" onClick={clearFilters}>
            清除條件
          </button>
        </p>
      )}

      {books.length === 0 && library.length === 0 && (
        <EmptyState image={openBookYellow}>這裡還沒有書，到搜尋頁加入吧。</EmptyState>
      )}
      {books.length === 0 && library.length > 0 && <p>沒有符合條件的書。</p>}

      <CategoryGroups
        books={books}
        reorder={{ labels: categoryOrder(library), onSave: onSetCategoryOrder }}
        renderBook={(book) => (
          <BookCard
            key={book.id}
            book={book}
            status={book.status}
            onChangeStatus={(status) => onChangeStatus(book, status)}
            onRemove={() => handleRemove(book)}
            onChangeCover={(dataUrl) => onChangeCover(book.id, dataUrl)}
            onEditInfo={(info) => onEditInfo(book.id, info)}
            categorySuggestions={categorySuggestions}
            belowAuthors={<ReviewReader book={book} />}
          >
            {book.status === "done" && (
              <FinishedDate
                finishedAt={book.finishedAt}
                onChange={(iso) => onUpdateFinishedAt(book.id, iso)}
              />
            )}
            <ReviewEditor book={book} onSave={(review) => onUpdateReview(book.id, review)} />
            {userId && (
              <ShareToggle
                title={book.title}
                checked={book.public !== false}
                onChange={(checked) => onSetPublic(book.id, checked)}
              />
            )}
          </BookCard>
        )}
      />

      {removed && <UndoToast title={removed.book.title} onUndo={handleUndo} />}

      {userId && (
        <SharePanel
          userId={userId}
          publicCount={library.filter((b) => b.public !== false).length}
          total={library.length}
          onSetAllPublic={onSetAllPublic}
        />
      )}

      <section className="backup">
        <button type="button" disabled={library.length === 0} onClick={() => downloadBackup(library)}>
          匯出備份
        </button>
        <button type="button" onClick={() => fileRef.current?.click()}>
          匯入備份
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="application/json,.json"
          hidden
          onChange={handleFile}
        />
        {backupMsg && (
          <p role="status" className={backupMsg.error ? "backup__msg backup__msg--error" : "backup__msg"}>
            {backupMsg.text}
          </p>
        )}
      </section>
    </main>
  );
}
