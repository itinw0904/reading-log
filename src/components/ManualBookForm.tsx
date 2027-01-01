import { useState } from "react";
import type { FormEvent } from "react";
import { normalizeCategory } from "../utils/category";
import { STATUS_LABELS } from "../types/book";
import type { BookSummary, ReadingStatus } from "../types/book";

interface Props {
  onAdd: (book: BookSummary, status: ReadingStatus) => void;
  /** 輸入類別時的建議清單（書櫃裡用過的類別）。 */
  categorySuggestions?: string[];
}

interface FormState {
  title: string;
  authors: string;
  pageCount: string;
  publisher: string;
  publishedDate: string;
  isbn: string;
  description: string;
  thumbnail: string;
  category: string;
  status: ReadingStatus;
}

const EMPTY: FormState = {
  title: "",
  authors: "",
  pageCount: "",
  publisher: "",
  publishedDate: "",
  isbn: "",
  description: "",
  thumbnail: "",
  category: "",
  status: "want",
};

function newId(): string {
  return `manual-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
}

export default function ManualBookForm({ onAdd, categorySuggestions = [] }: Props) {
  const [form, setForm] = useState<FormState>(EMPTY);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setNotice(null);

    const title = form.title.trim();
    if (!title) {
      setError("請輸入書名");
      return;
    }

    const thumbnail = form.thumbnail.trim();
    if (thumbnail && !/^https?:\/\//i.test(thumbnail)) {
      setError("封面網址要以 https:// 開頭");
      return;
    }

    const pages = Number(form.pageCount);
    if (form.pageCount.trim() && (!Number.isInteger(pages) || pages <= 0)) {
      setError("頁數請輸入正整數");
      return;
    }

    const book: BookSummary = {
      id: newId(),
      title,
      authors: form.authors
        .split(/[,，、]/)
        .map((a) => a.trim())
        .filter(Boolean),
      thumbnail: thumbnail ? thumbnail.replace(/^http:\/\//i, "https://") : undefined,
      pageCount: form.pageCount.trim() ? pages : undefined,
      categories: normalizeCategory(form.category) ? [normalizeCategory(form.category)] : undefined,
      publisher: form.publisher.trim() || undefined,
      publishedDate: form.publishedDate.trim() || undefined,
      isbn: form.isbn.trim() || undefined,
      description: form.description.trim() || undefined,
    };

    onAdd(book, form.status);
    setError(null);
    setNotice(`已將「${title}」加入「${STATUS_LABELS[form.status]}」，可到「我的書櫃」查看。`);
    setForm(EMPTY);
  }

  return (
    <form className="manual-form" onSubmit={handleSubmit}>
      <label>
        書名（必填）
        <input value={form.title} onChange={(e) => set("title", e.target.value)} />
      </label>
      <label>
        作者（多位用逗號或頓號分開）
        <input value={form.authors} onChange={(e) => set("authors", e.target.value)} />
      </label>
      <label>
        出版者
        <input value={form.publisher} onChange={(e) => set("publisher", e.target.value)} />
      </label>
      <label>
        出版日期
        <input
          value={form.publishedDate}
          onChange={(e) => set("publishedDate", e.target.value)}
          placeholder="例如 2020-09"
        />
      </label>
      <label>
        頁數
        <input
          type="number"
          min={1}
          value={form.pageCount}
          onChange={(e) => set("pageCount", e.target.value)}
        />
      </label>
      <label>
        ISBN
        <input value={form.isbn} onChange={(e) => set("isbn", e.target.value)} />
      </label>
      <label>
        書籍介紹（選填）
        <textarea
          rows={4}
          value={form.description}
          onChange={(e) => set("description", e.target.value)}
        />
      </label>
      <label>
        封面網址（選填）
        <input
          value={form.thumbnail}
          onChange={(e) => set("thumbnail", e.target.value)}
          placeholder="https://"
        />
      </label>
      <label>
        分類
        <input
          value={form.category}
          onChange={(e) => set("category", e.target.value)}
          list="manual-category-list"
          maxLength={20}
          placeholder="自己輸入（選填）"
        />
        <datalist id="manual-category-list">
          {categorySuggestions.map((c) => (
            <option key={c} value={c} />
          ))}
        </datalist>
      </label>
      <label>
        閱讀狀態
        <select
          value={form.status}
          onChange={(e) => set("status", e.target.value as ReadingStatus)}
        >
          {(Object.keys(STATUS_LABELS) as ReadingStatus[]).map((s) => (
            <option key={s} value={s}>
              {STATUS_LABELS[s]}
            </option>
          ))}
        </select>
      </label>

      {error && <p role="alert" className="manual-form__error">{error}</p>}
      {notice && <p role="status">{notice}</p>}

      <button type="submit">加入書櫃</button>
    </form>
  );
}
