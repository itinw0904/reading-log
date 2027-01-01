import { useEffect, useRef, useState } from "react";

interface Props {
  /** 目前的類別順序（不含「未分類」，它永遠排最後）。 */
  labels: string[];
  onSave: (labels: string[]) => void;
}

/** 調整類別順序（只有書櫃主人看得到）：拖曳左邊的把手，或用上下箭頭；讀者看到的順序也會跟著變。 */
export default function CategoryOrderEditor({ labels, onSave }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const listRef = useRef<HTMLOListElement>(null);
  const [items, setItems] = useState(labels);
  const [dragging, setDragging] = useState<string | null>(null);

  function open() {
    setItems(labels);
    dialogRef.current?.showModal();
  }

  function moveTo(label: string, to: number) {
    setItems((prev) => {
      const from = prev.indexOf(label);
      if (from < 0 || from === to) return prev;
      const next = [...prev];
      next.splice(from, 1);
      next.splice(to, 0, label);
      return next;
    });
  }

  // 拖曳中：手指／滑鼠移到哪一列，就把被拖的類別換到那個位置
  useEffect(() => {
    if (!dragging) return;
    const onMove = (e: PointerEvent) => {
      const rows = listRef.current?.querySelectorAll("li");
      if (!rows) return;
      for (let i = 0; i < rows.length; i++) {
        const r = rows[i].getBoundingClientRect();
        if (e.clientY >= r.top && e.clientY <= r.bottom) {
          moveTo(dragging, i);
          break;
        }
      }
    };
    const stop = () => setDragging(null);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", stop);
    window.addEventListener("pointercancel", stop);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", stop);
      window.removeEventListener("pointercancel", stop);
    };
  }, [dragging]);

  return (
    <>
      <button type="button" className="cat-reorder-btn" onClick={open}>
        調整類別順序
      </button>
      <dialog ref={dialogRef} className="review-dialog" aria-label="調整類別順序">
        <form
          className="review-dialog__form"
          onSubmit={(e) => {
            e.preventDefault();
            onSave(items);
            dialogRef.current?.close();
          }}
        >
          <h3>調整類別順序</h3>
          <p className="cat-order__hint">拖曳左邊的 ⋮⋮ 調整順序，也可以用上下箭頭。讀者看到的順序也會一樣。</p>
          <ol className="cat-order" ref={listRef}>
            {items.map((label, i) => (
              <li key={label} className={label === dragging ? "cat-order__item cat-order__item--drag" : "cat-order__item"}>
                <span
                  className="cat-order__handle"
                  role="img"
                  aria-label={`拖曳調整「${label}」的順序`}
                  onPointerDown={(e) => {
                    e.preventDefault();
                    setDragging(label);
                  }}
                >
                  ⋮⋮
                </span>
                <span className="cat-order__label">{label}</span>
                <button type="button" aria-label={`「${label}」往上移`} disabled={i === 0} onClick={() => moveTo(label, i - 1)}>
                  ↑
                </button>
                <button
                  type="button"
                  aria-label={`「${label}」往下移`}
                  disabled={i === items.length - 1}
                  onClick={() => moveTo(label, i + 1)}
                >
                  ↓
                </button>
              </li>
            ))}
          </ol>
          <div className="review-dialog__actions">
            <button type="button" onClick={() => dialogRef.current?.close()}>
              取消
            </button>
            <button type="submit" className="review-dialog__save">
              儲存
            </button>
          </div>
        </form>
      </dialog>
    </>
  );
}
