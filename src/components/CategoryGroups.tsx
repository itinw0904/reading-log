import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import CategoryOrderEditor from "./CategoryOrderEditor";
import { UNCATEGORIZED } from "../utils/category";

/** 置頂群組的名稱。 */
export const REVIEWS_GROUP = "看心得";
import { groupByCategory } from "../utils/library";
import type { LibraryBook } from "../types/book";

interface Props {
  books: LibraryBook[];
  renderBook: (book: LibraryBook) => ReactNode;
  /** 只有書櫃主人才有：可以調整類別順序。 */
  reorder?: { labels: string[]; onSave: (labels: string[]) => void };
}

/** 依類別分組顯示書櫃：每組上方是置中的類別 h2；電腦版右邊有類別選單、手機版有右下角浮動按鈕，點了會捲到該類別。 */
export default function CategoryGroups({ books, renderBook, reorder }: Props) {
  // 最上面固定多一組「看心得」：所有寫了心得或摘錄的書（原本的類別裡仍然保留）
  const reviewed = books.filter((b) => b.note || b.highlights);
  const categoryGroups = groupByCategory(books);
  const groups = reviewed.length > 0 ? [{ label: REVIEWS_GROUP, books: reviewed }, ...categoryGroups] : categoryGroups;
  const [open, setOpen] = useState(false);
  const fabRef = useRef<HTMLDivElement>(null);

  // 手機版浮動選單：點外面或按 Esc 就收起來
  useEffect(() => {
    if (!open) return;
    const onDown = (e: Event) => {
      if (fabRef.current && !fabRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  // 只有「未分類」一組時不需要標題和選單
  if (groups.length === 1 && groups[0].label === UNCATEGORIZED) {
    return <ul className="book-list">{books.map(renderBook)}</ul>;
  }

  function jump(index: number) {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.getElementById(`cat-${index}`)?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  }

  return (
    <div className="cat-layout">
      <div className="cat-groups">
        {reorder && reorder.labels.length > 1 && (
          <div className="cat-reorder">
            <CategoryOrderEditor labels={reorder.labels} onSave={reorder.onSave} />
          </div>
        )}
        {groups.map((g, i) => (
          <section key={g.label} id={`cat-${i}`} className={g.label === REVIEWS_GROUP && reviewed.length > 0 && i === 0 ? "cat-group cat-group--reviews" : "cat-group"} aria-labelledby={`cat-${i}-title`}>
            <h2 id={`cat-${i}-title`} className="cat-group__title">
              <span>{g.label}</span>
            </h2>
            <ul className="book-list">{g.books.map(renderBook)}</ul>
          </section>
        ))}
      </div>
      {groups.length > 1 && (
        <div className="cat-fab" ref={fabRef}>
          {open && (
            <ul id="cat-fab-list" className="cat-fab__list" aria-label="跳到類別">
              {groups.map((g, i) => (
                <li key={g.label}>
                  <button
                    type="button"
                    onClick={() => {
                      setOpen(false);
                      jump(i);
                    }}
                  >
                    <span className="cat-menu__label">{g.label}</span>
                    <span>{g.books.length}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
          <button
            type="button"
            className="cat-fab__btn"
            aria-label="類別選單"
            aria-expanded={open}
            aria-controls="cat-fab-list"
            onClick={() => setOpen((v) => !v)}
          >
            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
              <path d="M5 7h14M5 12h14M5 17h14" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
            </svg>
            <span>類別</span>
          </button>
        </div>
      )}
      {groups.length > 1 && (
        <nav className="cat-menu" aria-label="類別選單">
          <ul>
            {groups.map((g, i) => (
              <li key={g.label}>
                <button type="button" onClick={() => jump(i)}>
                  <span className="cat-menu__label">{g.label}</span>
                  <span>{g.books.length}</span>
                </button>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </div>
  );
}
