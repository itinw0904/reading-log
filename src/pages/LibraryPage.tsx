import { useState } from "react";
import BookCard from "../components/BookCard";
import FinishedDate from "../components/FinishedDate";
import ReviewEditor from "../components/ReviewEditor";
import { STATUS_LABELS } from "../types/book";
import type { BookSummary, LibraryBook, ReadingStatus } from "../types/book";

type Filter = ReadingStatus | "all";

interface Props {
  library: LibraryBook[];
  onChangeStatus: (book: BookSummary, status: ReadingStatus) => void;
  onRemove: (id: string) => void;
  onUpdateNote: (id: string, note?: string) => void;
  onUpdateFinishedAt: (id: string, finishedAt: string) => void;
}

export default function LibraryPage({
  library,
  onChangeStatus,
  onRemove,
  onUpdateNote,
  onUpdateFinishedAt,
}: Props) {
  const [filter, setFilter] = useState<Filter>("all");
  const books = filter === "all" ? library : library.filter((b) => b.status === filter);

  return (
    <main className="page">
      <h1>我的書單</h1>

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

      {books.length === 0 && <p>這裡還沒有書，到搜尋頁加入吧。</p>}

      <ul className="book-list">
        {books.map((book) => (
          <BookCard
            key={book.id}
            book={book}
            status={book.status}
            onChangeStatus={(status) => onChangeStatus(book, status)}
            onRemove={() => onRemove(book.id)}
          >
            {book.status === "done" && (
              <FinishedDate
                finishedAt={book.finishedAt}
                onChange={(iso) => onUpdateFinishedAt(book.id, iso)}
              />
            )}
            <ReviewEditor book={book} onSave={(note) => onUpdateNote(book.id, note)} />
          </BookCard>
        ))}
      </ul>
    </main>
  );
}
