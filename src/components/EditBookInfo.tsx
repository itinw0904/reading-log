import { useRef, useState } from "react";
import { parseAuthors } from "../utils/authors";

interface Props {
  title: string;
  authors: string[];
  onSave: (info: { title: string; authors: string[] }) => void;
}

/** 編輯書名與作者（我的書櫃專用）。 */
export default function EditBookInfo({ title, authors, onSave }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [titleText, setTitleText] = useState(title);
  const [authorText, setAuthorText] = useState(authors.join("、"));

  function open() {
    setTitleText(title);
    setAuthorText(authors.join("、"));
    dialogRef.current?.showModal();
  }

  const trimmed = titleText.trim();

  return (
    <>
      <button type="button" className="book-info-btn" onClick={open}>
        編輯書名／作者
      </button>
      <dialog ref={dialogRef} className="review-dialog" aria-label={`編輯「${title}」的書名與作者`}>
        <form
          className="review-dialog__form edit-info"
          onSubmit={(e) => {
            e.preventDefault();
            if (!trimmed) return;
            onSave({ title: trimmed, authors: parseAuthors(authorText) });
            dialogRef.current?.close();
          }}
        >
          <h3>編輯書名與作者</h3>
          <label>
            書名
            <input value={titleText} onChange={(e) => setTitleText(e.target.value)} required />
          </label>
          <label>
            作者（多位用「、」分隔）
            <input value={authorText} onChange={(e) => setAuthorText(e.target.value)} />
          </label>
          <div className="review-dialog__actions">
            <button type="button" onClick={() => dialogRef.current?.close()}>
              取消
            </button>
            <button type="submit" className="review-dialog__save" disabled={!trimmed}>
              儲存
            </button>
          </div>
        </form>
      </dialog>
    </>
  );
}
