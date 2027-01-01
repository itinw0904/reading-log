import { useRef, useState } from "react";
import type { LibraryBook } from "../types/book";
import {
  clearDraft,
  hasUnsavedDraft,
  loadDraft,
  saveDraft,
} from "../utils/draft";

interface Props {
  book: LibraryBook;
  onSave: (note?: string) => void;
}

/**
 * 心得在視窗裡編輯：輸入框夠大，按「儲存」才變成正式心得。
 * 打字時會自動存成草稿（只存在這個瀏覽器），切走、重新載入或按 Esc 關掉都不會丟；
 * 「存成草稿」直接收起視窗、保留草稿；只有按「儲存」或「捨棄」才會清掉草稿。
 */
export default function ReviewEditor({ book, onSave }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [draft, setDraft] = useState("");
  const [restored, setRestored] = useState(false);
  const readRef = useRef<HTMLDialogElement>(null);
  const [pending, setPending] = useState(() =>
    hasUnsavedDraft(loadDraft(book.id), book.note),
  );

  function open() {
    const saved = loadDraft(book.id);
    const restore = hasUnsavedDraft(saved, book.note);
    setDraft(restore && saved !== null ? saved : (book.note ?? ""));
    setRestored(restore);
    dialogRef.current?.showModal();
  }

  function change(text: string) {
    setDraft(text);
    saveDraft(book.id, text === (book.note ?? "") ? "" : text);
    setPending(hasUnsavedDraft(text, book.note));
  }

  function save() {
    onSave(draft.trim() || undefined);
    clearDraft(book.id);
    setPending(false);
    dialogRef.current?.close();
  }

  function keepDraft() {
    dialogRef.current?.close();
  }

  function discard() {
    clearDraft(book.id);
    setPending(false);
    dialogRef.current?.close();
  }

  return (
    <div className="review">
      <div className="review__buttons">
        {book.note && (
          <button
            type="button"
            className="review__toggle review__toggle--hl"
            onClick={() => readRef.current?.showModal()}
          >
            看心得
          </button>
        )}
        <button
          type="button"
          className={`review__toggle${!book.note || pending ? " review__toggle--hl" : ""}`}
          onClick={open}
        >
          {pending ? "繼續寫心得（有草稿）" : book.note ? "編輯心得" : "寫心得"}
        </button>
      </div>

      {book.note && (
        <dialog
          ref={readRef}
          className="review-dialog"
          aria-label={`${book.title} 的完整心得`}
        >
          <div className="review-dialog__form">
            <h3>{book.title}</h3>
            <div className="review-dialog__full">{book.note}</div>
            <div className="review-dialog__actions">
              <button type="button" onClick={() => readRef.current?.close()}>
                關閉
              </button>
            </div>
          </div>
        </dialog>
      )}

      <dialog
        ref={dialogRef}
        className="review-dialog"
        aria-label={`${book.title} 的心得`}
      >
        <form
          className="review-dialog__form"
          onSubmit={(e) => {
            e.preventDefault();
            save();
          }}
        >
          <h3>{book.title}</h3>
          {restored && (
            <p className="review-dialog__hint">已還原上次沒存的草稿</p>
          )}
          <textarea
            value={draft}
            onChange={(e) => change(e.target.value)}
            placeholder="寫下你的心得…"
            rows={8}
            aria-label="心得"
          />
          <div className="review-dialog__actions">
            <button type="button" onClick={discard}>
              捨棄
            </button>
            <button type="button" onClick={keepDraft}>
              存成草稿
            </button>
            <button type="submit" className="review-dialog__save">
              儲存
            </button>
          </div>
        </form>
      </dialog>
    </div>
  );
}
