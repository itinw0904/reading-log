import type { ReactNode } from "react";
import { STATUS_LABELS } from "../types/book";
import type { BookSummary, ReadingStatus } from "../types/book";

interface Props {
  book: BookSummary;
  status?: ReadingStatus;
  onChangeStatus: (status: ReadingStatus) => void;
  onRemove?: () => void;
  children?: ReactNode;
}

export default function BookCard({ book, status, onChangeStatus, onRemove, children }: Props) {
  const hasInfo = Boolean(book.pageCount) || Boolean(book.categories?.length);

  return (
    <li className="book-card">
      {book.thumbnail ? (
        <img src={book.thumbnail} alt={`${book.title} 封面`} />
      ) : (
        <div className="book-card__placeholder">無封面</div>
      )}
      <div className="book-card__body">
        <h3>{book.title}</h3>
        <p>{book.authors.join("、") || "作者不詳"}</p>
        {book.infoLink && (
          <a href={book.infoLink} target="_blank" rel="noreferrer">
            在 Google Books 查看
          </a>
        )}
        <div className="book-card__actions">
          <select
            value={status ?? ""}
            onChange={(e) => onChangeStatus(e.target.value as ReadingStatus)}
            aria-label="閱讀狀態"
          >
            {!status && (
              <option value="" disabled>
                加入書單…
              </option>
            )}
            {(Object.keys(STATUS_LABELS) as ReadingStatus[]).map((s) => (
              <option key={s} value={s}>
                {STATUS_LABELS[s]}
              </option>
            ))}
          </select>
          {onRemove && (
            <button type="button" onClick={onRemove}>
              移除
            </button>
          )}
        </div>
        {hasInfo && (
          <details className="book-info">
            <summary>書籍資訊</summary>
            <dl>
              {book.pageCount ? (
                <>
                  <dt>頁數</dt>
                  <dd>{book.pageCount}</dd>
                </>
              ) : null}
              {book.categories?.length ? (
                <>
                  <dt>分類</dt>
                  <dd>{book.categories.join("、")}</dd>
                </>
              ) : null}
            </dl>
          </details>
        )}
        {children}
      </div>
    </li>
  );
}