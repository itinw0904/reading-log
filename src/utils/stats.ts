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

function monthKey(year: number, month: number): string {
  return `${year}-${String(month).padStart(2, "0")}`;
}

/** 指定年份 1～12 月，每月讀完幾本（沒有書的月份補 0）。 */
export function monthlyDone(library: LibraryBook[], year: number): MonthCount[] {
  const counts = new Map<string, number>();
  for (let m = 1; m <= 12; m++) counts.set(monthKey(year, m), 0);

  for (const b of library) {
    if (b.status !== "done" || !b.finishedAt) continue;
    const d = new Date(b.finishedAt);
    const key = monthKey(d.getFullYear(), d.getMonth() + 1);
    if (counts.has(key)) counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return [...counts.entries()].map(([month, count]) => ({ month, count }));
}

/** 指定年份讀完的書。 */
export function doneInYear(library: LibraryBook[], year: number): LibraryBook[] {
  return library.filter(
    (b) => b.status === "done" && b.finishedAt && new Date(b.finishedAt).getFullYear() === year
  );
}

/** 可選的年份：從最早讀完的那年到今年，新的在前（至少有今年）。 */
export function doneYears(library: LibraryBook[], now: Date = new Date()): number[] {
  const thisYear = now.getFullYear();
  let earliest = thisYear;
  for (const b of library) {
    if (b.status !== "done" || !b.finishedAt) continue;
    earliest = Math.min(earliest, new Date(b.finishedAt).getFullYear());
  }
  const years: number[] = [];
  for (let y = thisYear; y >= earliest; y--) years.push(y);
  return years;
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
