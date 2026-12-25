import type { LibraryBook } from "../types/book";
import { categoryLabel } from "./category";

export interface MonthCount {
  month: string;
  count: number;
}

export interface CategoryCount {
  name: string;
  value: number;
}

function monthKey(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

/** 以 center 所在月份為中心，前後各 range 個月（含沒有書的月份，補 0）。 */
export function monthlyDone(
  library: LibraryBook[],
  center: Date = new Date(),
  range = 3
): MonthCount[] {
  const counts = new Map<string, number>();
  for (let i = -range; i <= range; i++) {
    counts.set(monthKey(new Date(center.getFullYear(), center.getMonth() + i, 1)), 0);
  }
  for (const b of library) {
    if (b.status !== "done" || !b.finishedAt) continue;
    const key = monthKey(new Date(b.finishedAt));
    if (counts.has(key)) counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return [...counts.entries()].map(([month, count]) => ({ month, count }));
}

export function categoryShare(library: LibraryBook[]): CategoryCount[] {
  const map = new Map<string, number>();
  for (const b of library) {
    const cats = b.categories?.length ? b.categories : ["未分類"];
    for (const c of cats) {
      const label = categoryLabel(c);
      map.set(label, (map.get(label) ?? 0) + 1);
    }
  }
  const sorted = [...map.entries()]
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);

  const top = sorted.slice(0, 5);
  const rest = sorted.slice(5).reduce((sum, c) => sum + c.value, 0);
  if (rest > 0) top.push({ name: "其他", value: rest });
  return top;
}
