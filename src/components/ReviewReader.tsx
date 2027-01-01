import { useId, useRef, useState } from "react";
import type { LibraryBook } from "../types/book";
import type { DraftKind } from "../utils/draft";
import ReviewTabs from "./ReviewTabs";

/** 「看心得」按鈕與閱讀視窗（分頁籤：心得、重點摘錄）。沒有任何內容時什麼都不顯示。 */
export default function ReviewReader({ book }: { book: LibraryBook }) {
  const uid = useId();
  const ref = useRef<HTMLDialogElement>(null);
  const [tab, setTab] = useState<DraftKind>("note");

  if (!book.note && !book.highlights) return null;
  const text = tab === "note" ? book.note : book.highlights;

  return (
    <>
      <button
        type="button"
        className="review__toggle review__toggle--hl"
        onClick={() => {
          setTab(book.note ? "note" : "highlights");
          ref.current?.showModal();
        }}
      >
        看心得
      </button>
      <dialog
        ref={ref}
        className="review-dialog"
        aria-label={`${book.title} 的完整心得`}
      >
        <div className="review-dialog__form">
          <h3>{book.title}</h3>
          <ReviewTabs active={tab} onChange={setTab} idBase={`${uid}-read`} />
          <div role="tabpanel" className="review-dialog__panel">
            {text ? (
              <div className="review-dialog__full">{text}</div>
            ) : (
              <p className="review-dialog__empty">
                {tab === "note" ? "還沒有寫心得。" : "還沒有摘錄重點。"}
              </p>
            )}
          </div>
          <div className="review-dialog__actions">
            <button type="button" onClick={() => ref.current?.close()}>
              關閉
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}
