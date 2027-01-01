import type { ReactNode } from "react";
import { UNCATEGORIZED } from "../utils/category";
import { groupByCategory } from "../utils/library";
import type { LibraryBook } from "../types/book";

interface Props {
  books: LibraryBook[];
  renderBook: (book: LibraryBook) => ReactNode;
}

/** 依類別分組顯示書櫃：每組左邊是類別 h2，電腦版右邊有類別選單，點了會捲到該類別。 */
export default function CategoryGroups({ books, renderBook }: Props) {
  const groups = groupByCategory(books);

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
        {groups.map((g, i) => (
          <section key={g.label} id={`cat-${i}`} className="cat-group" aria-labelledby={`cat-${i}-title`}>
            <h2 id={`cat-${i}-title`} className="cat-group__title">
              <span>{g.label}</span>
            </h2>
            <ul className="book-list">{g.books.map(renderBook)}</ul>
          </section>
        ))}
      </div>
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
