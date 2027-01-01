import { useRef, useState } from "react";
import { coverSources, hiResCover } from "../utils/cover";
import type { BookSummary } from "../types/book";

interface Props {
  book: BookSummary;
}

/** 封面依序嘗試：書本自己的封面 → Open Library；都失敗就顯示「無封面」。點封面可以放大。 */
export default function BookCover({ book }: Props) {
  const sources = coverSources(book);
  const [failed, setFailed] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const [hiResFailed, setHiResFailed] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const src = sources[failed];

  if (!src) return <div className="book-card__placeholder">無封面</div>;

  return (
    <>
      <button
        type="button"
        className="cover-zoom__btn"
        aria-label={`放大「${book.title}」封面`}
        onClick={() => {
          setZoomed(true);
          dialogRef.current?.showModal();
        }}
      >
        <img
          src={src}
          alt={`${book.title} 封面`}
          referrerPolicy="no-referrer"
          onError={() => setFailed((n) => n + 1)}
        />
      </button>
      <dialog
        ref={dialogRef}
        className="cover-zoom"
        aria-label={`${book.title} 封面大圖`}
        onClose={() => setZoomed(false)}
        onClick={() => dialogRef.current?.close()}
      >
        {zoomed && (
          <>
            <img
              className="cover-zoom__img"
              src={hiResFailed ? src : hiResCover(src)}
              alt={`${book.title} 封面大圖`}
              referrerPolicy="no-referrer"
              onError={() => setHiResFailed(true)}
            />
            <button
              type="button"
              className="cover-zoom__close"
              aria-label="關閉"
              onClick={() => dialogRef.current?.close()}
            >
              ✕
            </button>
          </>
        )}
      </dialog>
    </>
  );
}
