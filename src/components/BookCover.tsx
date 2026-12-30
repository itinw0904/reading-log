import { useState } from "react";
import { coverSources } from "../utils/cover";
import type { BookSummary } from "../types/book";

interface Props {
  book: BookSummary;
}

/** 封面依序嘗試：書本自己的封面 → Open Library；都失敗就顯示「無封面」。 */
export default function BookCover({ book }: Props) {
  const sources = coverSources(book);
  const [failed, setFailed] = useState(0);
  const src = sources[failed];

  if (!src) return <div className="book-card__placeholder">無封面</div>;

  return (
    <img
      src={src}
      alt={`${book.title} 封面`}
      referrerPolicy="no-referrer"
      onError={() => setFailed((n) => n + 1)}
    />
  );
}
