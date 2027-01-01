import { Fragment, useRef } from "react";
import type { ReactNode } from "react";
import { STATUS_LABELS } from "../types/book";
import { plainText, restoreBreaks } from "../utils/text";
import type { BookSummary, ReadingStatus } from "../types/book";
import BookCover from "./BookCover";
import CoverUpload from "./CoverUpload";
import { coverSources } from "../utils/cover";
import EditBookInfo from "./EditBookInfo";

function languageName(code: string): string {
  try {
    return (
      new Intl.DisplayNames(["zh-TW"], { type: "language" }).of(code) ?? code
    );
  } catch {
    return code;
  }
}

interface Props {
  book: BookSummary;
  status?: ReadingStatus;
  /** 沒有提供時是唯讀（瀏覽模式）：狀態只顯示文字，不能修改。 */
  onChangeStatus?: (status: ReadingStatus) => void;
  onRemove?: () => void;
  onChangeCover?: (dataUrl: string) => void;
  onEditInfo?: (info: { title: string; authors: string[]; categories?: string[] }) => void;
  /** 編輯分類時的建議清單。 */
  categorySuggestions?: string[];
  /** 顯示在作者下方（例如「看心得」）。 */
  belowAuthors?: ReactNode;
  children?: ReactNode;
}

export default function BookCard({
  book,
  status,
  onChangeStatus,
  onRemove,
  onChangeCover,
  onEditInfo,
  categorySuggestions,
  belowAuthors,
  children,
}: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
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
    <li className={`book-card${onChangeStatus ? "" : " book-card--readonly"}`}>
      <BookCover key={book.thumbnail ?? ""} book={book} />
      {onChangeStatus && book.id.startsWith("manual-") && (
        <span className="book-card__tag">手動新增</span>
      )}
      <div className="book-card__body">
        <h3 title={book.title}>{book.title}</h3>
        <p className="book-card__authors">
          {book.authors.join("、") || "作者不詳"}
        </p>
        {belowAuthors && <div className="book-card__below-authors">{belowAuthors}</div>}
        <div className="book-card__actions">
          {!onChangeStatus && status && (
            <span className="book-card__status">{STATUS_LABELS[status]}</span>
          )}
          {onChangeStatus && (
            <select
              value={status ?? ""}
              onChange={(e) => onChangeStatus(e.target.value as ReadingStatus)}
              aria-label="閱讀狀態"
            >
              {!status && (
                <option value="" disabled>
                  加入書櫃…
                </option>
              )}
              {(Object.keys(STATUS_LABELS) as ReadingStatus[]).map((s) => (
                <option key={s} value={s}>
                  {STATUS_LABELS[s]}
                </option>
              ))}
            </select>
          )}
        </div>
        <div className="book-card__links">
          {onChangeCover && (
            <CoverUpload
              hasCover={coverSources(book).length > 0}
              onChange={onChangeCover}
            />
          )}
          {(intro || infoRows.length > 0) && (
            <>
              <button
                type="button"
                className="book-info-btn"
                onClick={() => dialogRef.current?.showModal()}
              >
                書籍資訊
              </button>
              <dialog
                ref={dialogRef}
                className="book-dialog"
                aria-label={`${book.title} 書籍資訊`}
                onClick={(e) => {
                  if (e.target === e.currentTarget) e.currentTarget.close();
                }}
              >
                <header className="book-dialog__head">
                  <h3>{book.title}</h3>
                  <button
                    type="button"
                    aria-label="關閉"
                    onClick={() => dialogRef.current?.close()}
                  >
                    ✕
                  </button>
                </header>
                <div className="book-dialog__body">
                  {intro && (
                    <section className="book-info__intro">
                      <h4>書籍介紹</h4>
                      <p>{intro}</p>
                      {book.infoLink && (
                        <small>介紹資料來源：Google Books</small>
                      )}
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
                </div>
              </dialog>
            </>
          )}
          {onEditInfo && (
            <EditBookInfo
              title={book.title}
              authors={book.authors}
              categories={book.categories}
              categorySuggestions={categorySuggestions}
              onSave={onEditInfo}
            />
          )}
          {onRemove && (
            <button type="button" className="book-info-btn" onClick={onRemove}>
              移除
            </button>
          )}
        </div>
        {children && <div className="book-card__extra">{children}</div>}
      </div>
    </li>
  );
}
