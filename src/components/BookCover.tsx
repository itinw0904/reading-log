import { useState } from "react";
import type { ChangeEvent } from "react";
import { coverSources } from "../utils/cover";
import { imageToDataUrl } from "../utils/image";
import type { BookSummary } from "../types/book";

interface Props {
  book: BookSummary;
  /** 有給的話，找不到封面時可以自己上傳 */
  onChangeCover?: (dataUrl: string) => void;
}

/** 封面依序嘗試：書本自己的封面 → Open Library；都失敗就顯示「無封面」，並可自己上傳。 */
export default function BookCover({ book, onChangeCover }: Props) {
  const sources = coverSources(book);
  const [failed, setFailed] = useState(0);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const src = sources[failed];

  if (src) {
    return (
      <img
        src={src}
        alt={`${book.title} 封面`}
        referrerPolicy="no-referrer"
        onError={() => setFailed((n) => n + 1)}
      />
    );
  }

  async function onFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file || !onChangeCover) return;
    try {
      onChangeCover(await imageToDataUrl(file));
      setUploadError(null);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : "上傳失敗");
    }
  }

  return (
    <div className="book-card__placeholder">
      <span>無封面</span>
      {onChangeCover && (
        <label className="cover-upload">
          上傳封面
          <input type="file" accept="image/*" onChange={onFile} hidden />
        </label>
      )}
      {uploadError && <small role="alert">{uploadError}</small>}
    </div>
  );
}
