import { useRef, useState } from "react";
import type { ChangeEvent } from "react";
import BookCard from "../components/BookCard";
import FinishedDate from "../components/FinishedDate";
import EmptyState from "../components/EmptyState";
import PageTitle from "../components/PageTitle";
import RatingStars from "../components/RatingStars";
import TagEditor from "../components/TagEditor";
import ReviewEditor from "../components/ReviewEditor";
import twoBooks from "../assets/two-books.png";
import openBookYellow from "../assets/open-book-yellow.png";
import { downloadBackup, parseBackup } from "../utils/backup";
import { allTags, SORT_LABELS, viewBooks } from "../utils/library";
import type { SortKey } from "../utils/library";
import { STATUS_LABELS } from "../types/book";
import type { BookSummary, LibraryBook, ReadingStatus } from "../types/book";

type Filter = ReadingStatus | "all";

interface Props {
  library: LibraryBook[];
  onChangeStatus: (book: BookSummary, status: ReadingStatus) => void;
  onRemove: (id: string) => void;
  onUpdateNote: (id: string, note?: string) => void;
  onUpdateFinishedAt: (id: string, finishedAt: string) => void;
  onChangeCover: (id: string, dataUrl: string) => void;
  onChangeRating: (id: string, rating?: number) => void;
  onChangeTags: (id: string, tags: string[]) => void;
  onImport: (books: LibraryBook[]) => void;
}

export default function LibraryPage({
  library,
  onChangeStatus,
  onRemove,
  onUpdateNote,
  onUpdateFinishedAt,
  onChangeCover,
  onChangeRating,
  onChangeTags,
  onImport,
}: Props) {
  const [filter, setFilter] = useState<Filter>("all");
  const fileRef = useRef<HTMLInputElement>(null);
  const [backupMsg, setBackupMsg] = useState<{ text: string; error: boolean } | null>(null);
  const [query, setQuery] = useState("");
  const [tag, setTag] = useState<string | null>(null);
  const [sort, setSort] = useState<SortKey>("added");
  const tags = allTags(library);
  // 選到的標籤如果已經沒有任何書在用（被移除了），就當作沒選
  const activeTag = tag !== null && tags.includes(tag) ? tag : null;
  const books = viewBooks(library, { status: filter, query, tag: activeTag, sort });
  const isFiltered = filter !== "all" || query.trim() !== "" || activeTag !== null;

  function clearFilters() {
    setFilter("all");
    setQuery("");
    setTag(null);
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
        text: `匯入完成：新增 ${added} 本，${imported.length - added} 本已在書單中而略過。`,
        error: false,
      });
    } catch (err) {
      setBackupMsg({ text: err instanceof Error ? err.message : "匯入失敗", error: true });
    }
  }

  return (
    <main className="page">
      <PageTitle icon={twoBooks}>我的書單</PageTitle>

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
            placeholder="搜尋書名、作者、心得、標籤"
            aria-label="搜尋我的書單"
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

      {tags.length > 0 && (
        <div className="tag-filters" role="group" aria-label="標籤篩選">
          {tags.map((t) => (
            <button
              key={t}
              type="button"
              className={t === activeTag ? "active" : ""}
              aria-pressed={t === activeTag}
              onClick={() => setTag(t === activeTag ? null : t)}
            >
              {t}
            </button>
          ))}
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

      <ul className="book-list">
        {books.map((book) => (
          <BookCard
            key={book.id}
            book={book}
            status={book.status}
            onChangeStatus={(status) => onChangeStatus(book, status)}
            onRemove={() => onRemove(book.id)}
            onChangeCover={(dataUrl) => onChangeCover(book.id, dataUrl)}
          >
            {book.status === "done" && (
              <RatingStars rating={book.rating} onChange={(r) => onChangeRating(book.id, r)} />
            )}
            {book.status === "done" && (
              <FinishedDate
                finishedAt={book.finishedAt}
                onChange={(iso) => onUpdateFinishedAt(book.id, iso)}
              />
            )}
            <TagEditor tags={book.tags} onChange={(t) => onChangeTags(book.id, t)} />
            <ReviewEditor book={book} onSave={(note) => onUpdateNote(book.id, note)} />
          </BookCard>
        ))}
      </ul>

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
