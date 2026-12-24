import { useState } from "react";
import type { LibraryBook } from "../types/book";

interface Props {
  book: LibraryBook;
  onSave: (note?: string) => void;
}

export default function ReviewEditor({ book, onSave }: Props) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(book.note ?? "");

  return (
    <div className="review">
      <button
        type="button"
        className="review__toggle"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        {book.note ? "編輯心得" : "寫心得"}
      </button>

      {open && (
        <textarea
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={() => onSave(draft.trim() || undefined)}
          placeholder="寫下你的心得…"
          rows={4}
          aria-label="心得"
        />
      )}
      {!open && book.note && <p className="review__note">{book.note}</p>}
    </div>
  );
}
