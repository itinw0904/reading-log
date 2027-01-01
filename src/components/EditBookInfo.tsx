import { useId, useRef, useState } from "react";
import { parseAuthors } from "../utils/authors";
import { categoryLabel, normalizeCategory } from "../utils/category";

interface Props {
  title: string;
  authors: string[];
  categories?: string[];
  /** 輸入類別時的建議清單（書櫃裡用過的類別）。 */
  categorySuggestions?: string[];
  /** categories 有值才代表分類有變動（空陣列＝清除分類）。 */
  onSave: (info: { title: string; authors: string[]; categories?: string[] }) => void;
}

/** 編輯書名與作者（我的書櫃專用）。 */
export default function EditBookInfo({ title, authors, categories, categorySuggestions = [], onSave }: Props) {
  const initialCategory = categories?.[0] ? categoryLabel(categories[0]) : "";
  const listId = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [titleText, setTitleText] = useState(title);
  const [authorText, setAuthorText] = useState(authors.join("、"));
  const [category, setCategory] = useState(initialCategory);

  function open() {
    setTitleText(title);
    setAuthorText(authors.join("、"));
    setCategory(initialCategory);
    dialogRef.current?.showModal();
  }

  const trimmed = titleText.trim();

  return (
    <>
      <button type="button" className="book-info-btn" onClick={open}>
        編輯書名／作者／分類
      </button>
      <dialog ref={dialogRef} className="review-dialog" aria-label={`編輯「${title}」的書名與作者`}>
        <form
          className="review-dialog__form edit-info"
          onSubmit={(e) => {
            e.preventDefault();
            if (!trimmed) return;
            onSave({
              title: trimmed,
              authors: parseAuthors(authorText),
              ...(normalizeCategory(category) !== initialCategory
                ? { categories: normalizeCategory(category) ? [normalizeCategory(category)] : [] }
                : {}),
            });
            dialogRef.current?.close();
          }}
        >
          <h3>編輯書名、作者與分類</h3>
          <label>
            書名
            <input value={titleText} onChange={(e) => setTitleText(e.target.value)} required />
          </label>
          <label>
            作者（多位用「、」分隔）
            <input value={authorText} onChange={(e) => setAuthorText(e.target.value)} />
          </label>
          <label>
            分類
            <input
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              list={listId}
              maxLength={20}
              placeholder="自己輸入，例如：小說、心理學（留空＝未分類）"
            />
            <datalist id={listId}>
              {categorySuggestions.map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>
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
