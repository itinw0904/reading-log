import type { LibraryBook, ReadingStatus } from "../types/book";
import { UNCATEGORIZED, categoryLabel } from "./category";

export type SortKey = "added" | "title" | "finished";

export const SORT_LABELS: Record<SortKey, string> = {
  added: "最近加入",
  title: "書名",
  finished: "完讀日期",
};

export interface LibraryView {
  status: ReadingStatus | "all";
  query: string;
  tag: string | null;
  sort: SortKey;
}

/** 把一本書插回指定位置（超出範圍就放到最前或最後）；id 已存在時不重複加入。 */
export function insertAt(library: LibraryBook[], book: LibraryBook, index: number): LibraryBook[] {
  if (library.some((b) => b.id === book.id)) return library;
  const at = Math.max(0, Math.min(index, library.length));
  return [...library.slice(0, at), book, ...library.slice(at)];
}

export const MAX_TAGS = 10;
const MAX_TAG_LENGTH = 20;

/** 標籤去掉前後空白與開頭的 #，連續空白合併成一個，太長的截斷；空的回傳 null。 */
export function normalizeTag(raw: string): string | null {
  const tag = raw.trim().replace(/^#+/, "").trim().replace(/\s+/g, " ").slice(0, MAX_TAG_LENGTH);
  return tag === "" ? null : tag;
}

/** 新增標籤：不分大小寫去重，最多 MAX_TAGS 個；無法新增時回傳原陣列。 */
export function addTag(tags: string[], raw: string): string[] {
  const tag = normalizeTag(raw);
  if (!tag || tags.length >= MAX_TAGS) return tags;
  if (tags.some((t) => t.toLowerCase() === tag.toLowerCase())) return tags;
  return [...tags, tag];
}

/** 書櫃裡出現過的所有標籤，用得多的排前面。 */
export function allTags(library: LibraryBook[]): string[] {
  const counts = new Map<string, number>();
  for (const b of library) for (const t of b.tags) counts.set(t, (counts.get(t) ?? 0) + 1);
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "zh-Hant"))
    .map(([tag]) => tag);
}

function matchesQuery(book: LibraryBook, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  const haystack = [book.title, ...book.authors, book.note ?? "", book.highlights ?? "", ...book.tags].join("\n").toLowerCase();
  return haystack.includes(q);
}

/** 沒有值的排最後。 */
function byOptionalDesc(a: string | undefined, b: string | undefined): number {
  if (a === undefined && b === undefined) return 0;
  if (a === undefined) return 1;
  if (b === undefined) return -1;
  return a < b ? 1 : a > b ? -1 : 0;
}

/** 一本書的類別名稱（中文）；沒有分類回傳 undefined。 */
export function bookCategory(book: LibraryBook): string | undefined {
  const raw = book.categories?.[0];
  return raw ? categoryLabel(raw) || undefined : undefined;
}

export interface CategoryGroup {
  label: string;
  books: LibraryBook[];
}

/** 依類別分組：有排過順序的依順序，其餘依筆畫／字母，「未分類」放最後；組內維持傳進來的順序。 */
export function groupByCategory(books: LibraryBook[]): CategoryGroup[] {
  const map = new Map<string, LibraryBook[]>();
  for (const b of books) {
    const label = bookCategory(b) ?? UNCATEGORIZED;
    map.set(label, [...(map.get(label) ?? []), b]);
  }
  const rankOf = (list: LibraryBook[]) => {
    const ranks = list.map((b) => b.categoryRank).filter((r): r is number => r !== undefined);
    return ranks.length > 0 ? Math.min(...ranks) : undefined;
  };
  return [...map.entries()]
    .map(([label, list]) => ({ label, books: list, rank: rankOf(list) }))
    .sort((a, b) => {
      if (a.label === UNCATEGORIZED) return 1;
      if (b.label === UNCATEGORIZED) return -1;
      if (a.rank !== undefined && b.rank !== undefined) return a.rank - b.rank || a.label.localeCompare(b.label, "zh-Hant");
      if (a.rank !== undefined) return -1;
      if (b.rank !== undefined) return 1;
      return a.label.localeCompare(b.label, "zh-Hant");
    })
    .map(({ label, books: list }) => ({ label, books: list }));
}

/** 書櫃目前的類別順序（不含「未分類」）。 */
export function categoryOrder(library: LibraryBook[]): string[] {
  return groupByCategory(library)
    .map((g) => g.label)
    .filter((l) => l !== UNCATEGORIZED);
}

/** 依給定的類別順序，把每本書的 categoryRank 設好；沒變的書維持原物件。 */
export function applyCategoryOrder(library: LibraryBook[], labels: string[]): LibraryBook[] {
  return library.map((b) => {
    const label = bookCategory(b);
    const rank = label === undefined ? -1 : labels.indexOf(label);
    if (rank < 0 || b.categoryRank === rank) return b;
    return { ...b, categoryRank: rank };
  });
}

/** 書櫃裡用過的類別（輸入時當建議清單），用得多的排前面。 */
export function usedCategories(library: LibraryBook[]): string[] {
  const counts = new Map<string, number>();
  for (const b of library) {
    const c = bookCategory(b);
    if (c) counts.set(c, (counts.get(c) ?? 0) + 1);
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "zh-Hant"))
    .map(([c]) => c);
}

function compareBooks(sort: SortKey) {
  const byTitle = (a: LibraryBook, b: LibraryBook) => a.title.localeCompare(b.title, "zh-Hant");
  return (a: LibraryBook, b: LibraryBook): number => {
    switch (sort) {
      case "title":
        return byTitle(a, b);
      case "finished":
        return byOptionalDesc(a.finishedAt, b.finishedAt) || byTitle(a, b);
      case "added":
        return byOptionalDesc(a.addedAt, b.addedAt) || byTitle(a, b);
    }
  };
}

/** 依狀態、關鍵字（書名／作者／心得／標籤）、標籤篩選，再排序。不會改動原陣列。 */
export function viewBooks(library: LibraryBook[], view: LibraryView): LibraryBook[] {
  return library
    .filter((b) => view.status === "all" || b.status === view.status)
    .filter((b) => view.tag === null || b.tags.includes(view.tag))
    .filter((b) => matchesQuery(b, view.query))
    .sort(compareBooks(view.sort));
}
