import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { fetchOwnSlug, saveOwnSlug } from "../lib/publicLibrary";
import { isValidSlug, normalizeSlug, shareUrl } from "../utils/slug";

interface Props {
  userId: string;
  publicCount: number;
  total: number;
  onSetAllPublic: (isPublic: boolean) => void;
}

/** 設定專屬網址的代號、複製分享連結，並可一次公開或取消公開所有書。 */
export default function SharePanel({
  userId,
  publicCount,
  total,
  onSetAllPublic,
}: Props) {
  const [slug, setSlug] = useState<string | null>(null);
  const [input, setInput] = useState("");
  const [loaded, setLoaded] = useState(false);
  const [msg, setMsg] = useState<{ text: string; error: boolean } | null>(null);

  useEffect(() => {
    let cancelled = false;
    void fetchOwnSlug(userId).then((s) => {
      if (cancelled) return;
      setSlug(s);
      setInput(s ?? "");
      setLoaded(true);
    });
    return () => {
      cancelled = true;
    };
  }, [userId]);

  async function submit(e: FormEvent) {
    e.preventDefault();
    const next = normalizeSlug(input);
    if (!isValidSlug(next)) {
      setMsg({
        text: "代號請用 3～30 個小寫英文字母、數字或連字號（-）。",
        error: true,
      });
      return;
    }
    const result = await saveOwnSlug(userId, next);
    if (result === "ok") {
      setSlug(next);
      setInput(next);
      setMsg({ text: "已儲存。", error: false });
    } else if (result === "taken") {
      setMsg({ text: "這個代號已經有人用了，換一個試試。", error: true });
    } else {
      setMsg({ text: "儲存失敗，請稍後再試。", error: true });
    }
  }

  async function copy() {
    if (!slug) return;
    try {
      await navigator.clipboard.writeText(
        shareUrl(window.location.origin, slug),
      );
      setMsg({ text: "連結已複製。", error: false });
    } catch {
      setMsg({ text: "無法自動複製，請手動選取連結。", error: true });
    }
  }

  if (!loaded) return null;

  return (
    <section className="share" aria-label="分享設定">
      <h2>分享給讀者</h2>
      <p className="share__hint">
        讀者只看得到你標成「公開」的書（含心得與重點摘錄），不能修改任何內容。目前公開{" "}
        {publicCount} / {total} 本。
      </p>
      <form className="share__form" onSubmit={submit}>
        <label>
          專屬代號
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="例如 yiting-books"
            autoCapitalize="none"
            spellCheck={false}
          />
        </label>
        <button type="submit">儲存代號</button>
      </form>
      {slug && (
        <p className="share__link">
          <a
            href={shareUrl(window.location.origin, slug)}
            target="_blank"
            rel="noreferrer"
          >
            {shareUrl(window.location.origin, slug)}
          </a>
          <button type="button" onClick={copy}>
            複製連結
          </button>
        </p>
      )}
      <div className="share__bulk">
        <button
          type="button"
          onClick={() => onSetAllPublic(true)}
          disabled={total === 0}
        >
          全部設為公開
        </button>
        <button
          type="button"
          onClick={() => onSetAllPublic(false)}
          disabled={total === 0}
        >
          全部設為不公開
        </button>
      </div>
      {msg && (
        <p
          role="status"
          className={
            msg.error ? "backup__msg backup__msg--error" : "backup__msg"
          }
        >
          {msg.text}
        </p>
      )}
    </section>
  );
}
