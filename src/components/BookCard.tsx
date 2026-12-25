import { Fragment } from "react";
import type { ReactNode } from "react";
import { STATUS_LABELS } from "../types/book";
import { plainText, restoreBreaks } from "../utils/text";
import type { BookSummary, ReadingStatus } from "../types/book";

function languageName(code: string): string {
  try {
    return new Intl.DisplayNames(["zh-TW"], { type: "language" }).of(code) ?? code;
  } catch {
    return code;
  }
}

interface Props {
  book: BookSummary;
  status?: ReadingStatus;
  onChangeStatus: (status: ReadingStatus) => void;
  onRemove?: () => void;
  children?: ReactNode;
}

export default function BookCard({ book, status, onChangeStatus, onRemove, children }: Props) {
  const plainIntro = book.description ? plainText(book.description) : "";
  const intro = book.infoLink ? restoreBreaks(plainIntro) : plainIntro;
  const infoRows = [
    ["出版者", book.publisher],
    ["出版日期", book.publishedDate],
    ["頁數", book.pageCount ? String(book.pageCount) : undefined],
    ["語言", book.language ? languageName(book.language) : undefined],
    ["ISBN", book.isbn],
    ["類型", book.categories?.length ? book.categories.join(" / ") : undefined],
  ].filter((row): row is [string, string] => Boolean(row[1]));

  return (
    <li className="book-card">
      {book.thumbnail ? (
        <img src={book.thumbnail} alt={`${book.title} 封面`} />
      ) : (
        <div className="book-card__placeholder">無封面</div>
      )}
      <div className="book-card__body">
        <h3>{book.title}</h3>
        {book.id.startsWith("manual-") && <span className="book-card__tag">手動新增</span>}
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
        {(intro || infoRows.length > 0) && (
          <details className="book-info">
            <summary>書籍資訊</summary>
            {intro && (
              <section className="book-info__intro">
                <h4>書籍介紹</h4>
                <p>{intro}</p>
                {book.infoLink && <small>介紹資料來源：Google Books</small>}
              </section>
            )}
            {infoRows.length > 0 && (
              <dl>
                {infoRows.map(([label, value]) => (
                  <Fragment key={label}>
                    <dt>{label}</dt>
                    <dd>{value}</dd>
                  </Fragment>
                ))}
              </dl>
            )}
          </details>
        )}
        {children}
      </div>
    </li>
  );
}