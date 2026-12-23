import { STATUS_LABELS } from "../types/book";
import type { BookSummary, ReadingStatus } from "../types/book";

interface Props {
  book: BookSummary;
  status?: ReadingStatus;
  onChangeStatus: (status: ReadingStatus) => void;
  onRemove?: () => void;
}

export default function BookCard({ book, status, onChangeStatus, onRemove }: Props) {
  return (
    <li className="book-card">
      {book.thumbnail ? (
        <img src={book.thumbnail} alt={`${book.title} 封面`} />
      ) : (
        <div className="book-card__placeholder">無封面</div>
      )}
      <div>
        <h3>{book.title}</h3>
        <p>{book.authors.join("、") || "作者不詳"}</p>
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
      </div>
    </li>
  );
}