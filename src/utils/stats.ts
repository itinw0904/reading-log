import type { LibraryBook } from "../types/book";

export interface MonthCount {
  month: string;
  count: number;
}

export interface CategoryCount {
  name: string;
  value: number;
}

export function monthlyDone(library: LibraryBook[]): MonthCount[] {
  const map = new Map<string, number>();
  for (const b of library) {
    if (b.status !== "done" || !b.finishedAt) continue;
    const d = new Date(b.finishedAt);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    map.set(key, (map.get(key) ?? 0) + 1);
  }
  return [...map.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, count]) => ({ month, count }));
}

export function categoryShare(library: LibraryBook[]): CategoryCount[] {
  const map = new Map<string, number>();
  for (const b of library) {
    const cats = b.categories?.length ? b.categories : ["未分類"];
    for (const c of cats) map.set(c, (map.get(c) ?? 0) + 1);
  }
  const sorted = [...map.entries()]
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);

  const top = sorted.slice(0, 5);
  const rest = sorted.slice(5).reduce((sum, c) => sum + c.value, 0);
  if (rest > 0) top.push({ name: "其他", value: rest });
  return top;
}
