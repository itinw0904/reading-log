import { useId, useRef, useState } from "react";
import type { LibraryBook } from "../types/book";
import {
  clearDraft,
  hasUnsavedDraft,
  loadDraft,
  saveDraft,
  type DraftKind,
} from "../utils/draft";

interface Review {
  note?: string;
  highlights?: string;
}

interface Props {
  book: LibraryBook;
  onSave: (review: Review) => void;
}

const TABS: { kind: DraftKind; label: string }[] = [
  { kind: "note", label: "心得" },
  { kind: "highlights", label: "重點摘錄" },
];

function Tabs({
  active,
  onChange,
  idBase,
}: {
  active: DraftKind;
  onChange: (k: DraftKind) => void;
  idBase: string;
}) {
  return (
    <div className="tabs" role="tablist">
      {TABS.map((t) => (
        <button
          key={t.kind}
          id={`${idBase}-${t.kind}`}
          type="button"
          role="tab"
          aria-selected={active === t.kind}
          className={
            active === t.kind ? "tabs__tab tabs__tab--on" : "tabs__tab"
          }
          onClick={() => onChange(t.kind)}
        >
          {t.label}
        </button>
      ))}
    </div>
  );
}

/**
 * 心得與重點摘錄在視窗裡編輯，用分頁籤切換：輸入框夠大，按「儲存」才變成正式內容。
 * 打字時會自動存成草稿（只存在這個瀏覽器），切走、重新載入或按 Esc 關掉都不會丟；
 * 「存成草稿」直接收起視窗、保留草稿；只有按「儲存」或「捨棄」才會清掉草稿。
 */
export default function ReviewEditor({ book, onSave }: Props) {
  const uid = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const readRef = useRef<HTMLDialogElement>(null);
  const [values, setValues] = useState<Record<DraftKind, string>>({
    note: "",
    highlights: "",
  });
  const [editTab, setEditTab] = useState<DraftKind>("note");
  const [readTab, setReadTab] = useState<DraftKind>("note");
  const [restored, setRestored] = useState(false);

  const saved: Record<DraftKind, string | undefined> = {
    note: book.note,
    highlights: book.highlights,
  };
  const computePending = () =>
    TABS.some((t) =>
      hasUnsavedDraft(loadDraft(book.id, t.kind), saved[t.kind]),
    );
  const [pending, setPending] = useState(computePending);
  const hasContent = Boolean(book.note || book.highlights);

  function open() {
    const next = { note: "", highlights: "" };
    let anyRestored = false;
    for (const t of TABS) {
      const draft = loadDraft(book.id, t.kind);
      const restore = hasUnsavedDraft(draft, saved[t.kind]);
      next[t.kind] = restore && draft !== null ? draft : (saved[t.kind] ?? "");
      anyRestored ||= restore;
    }
    setValues(next);
    setRestored(anyRestored);
    setEditTab("note");
    dialogRef.current?.showModal();
  }

  function openRead() {
    setReadTab(book.note ? "note" : "highlights");
    readRef.current?.showModal();
  }

  function change(kind: DraftKind, text: string) {
    setValues((v) => ({ ...v, [kind]: text }));
    saveDraft(book.id, text === (saved[kind] ?? "") ? "" : text, kind);
    setPending(computePending());
  }

  function save() {
    onSave({
      note: values.note.trim() || undefined,
      highlights: values.highlights.trim() || undefined,
    });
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

  const readText = readTab === "note" ? book.note : book.highlights;

  return (
    <div className="review">
      <div className="review__buttons">
        {hasContent && (
          <button
            type="button"
            className="review__toggle review__toggle--hl"
            onClick={openRead}
          >
            看心得
          </button>
        )}
        <button
          type="button"
          className={`review__toggle${!hasContent || pending ? " review__toggle--hl" : ""}`}
          onClick={open}
        >
          {pending
            ? "繼續寫心得（有草稿）"
            : hasContent
              ? "編輯心得"
              : "寫心得"}
        </button>
      </div>

      {hasContent && (
        <dialog
          ref={readRef}
          className="review-dialog"
          aria-label={`${book.title} 的完整心得`}
        >
          <div className="review-dialog__form">
            <h3>{book.title}</h3>
            <Tabs
              active={readTab}
              onChange={setReadTab}
              idBase={`${uid}-read`}
            />
            <div role="tabpanel" className="review-dialog__panel">
              {readText ? (
                <div className="review-dialog__full">{readText}</div>
              ) : (
                <p className="review-dialog__empty">
                  {readTab === "note" ? "還沒有寫心得。" : "還沒有摘錄重點。"}
                </p>
              )}
            </div>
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
          <Tabs active={editTab} onChange={setEditTab} idBase={`${uid}-edit`} />
          <div role="tabpanel">
            {editTab === "note" ? (
              <textarea
                value={values.note}
                onChange={(e) => change("note", e.target.value)}
                placeholder="寫下你的心得…"
                rows={8}
                aria-label="心得"
              />
            ) : (
              <textarea
                value={values.highlights}
                onChange={(e) => change("highlights", e.target.value)}
                placeholder="貼上或寫下書中的重點段落，可以註明頁碼…"
                rows={8}
                aria-label="重點摘錄"
              />
            )}
          </div>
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
