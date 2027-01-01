import { describe, expect, it } from "vitest";
import { categoryShare, doneInYear, doneYears, monthlyDone } from "./stats";
import { makeBook } from "./testHelpers";

// 用本地時間的中午，避免時區讓日期跨月
const at = (y: number, m: number, d: number) => new Date(y, m - 1, d, 12).toISOString();

describe("monthlyDone", () => {
  it("永遠回傳 12 個月，沒有書的月份是 0", () => {
    const result = monthlyDone([], 2026);
    expect(result).toHaveLength(12);
    expect(result[0]).toEqual({ month: "2026-01", count: 0 });
    expect(result[11]).toEqual({ month: "2026-12", count: 0 });
  });

  it("只計算指定年份、狀態為已讀的書", () => {
    const library = [
      makeBook({ id: "1", status: "done", finishedAt: at(2026, 3, 5) }),
      makeBook({ id: "2", status: "done", finishedAt: at(2026, 3, 28) }),
      makeBook({ id: "3", status: "done", finishedAt: at(2025, 3, 5) }),
      makeBook({ id: "4", status: "reading", finishedAt: at(2026, 3, 5) }),
      makeBook({ id: "5", status: "done" }),
    ];
    const result = monthlyDone(library, 2026);
    expect(result.find((r) => r.month === "2026-03")?.count).toBe(2);
    expect(result.reduce((sum, r) => sum + r.count, 0)).toBe(2);
  });
});

describe("doneYears", () => {
  const now = new Date(2026, 5, 1);

  it("沒有已讀的書時只有今年", () => {
    expect(doneYears([], now)).toEqual([2026]);
  });

  it("從今年排到最早讀完的那年，新的在前", () => {
    const library = [makeBook({ status: "done", finishedAt: at(2024, 1, 10) })];
    expect(doneYears(library, now)).toEqual([2026, 2025, 2024]);
  });

  it("沒有完讀日期或未讀完的書不影響年份", () => {
    const library = [
      makeBook({ id: "1", status: "reading", finishedAt: at(2020, 1, 1) }),
      makeBook({ id: "2", status: "done" }),
    ];
    expect(doneYears(library, now)).toEqual([2026]);
  });
});

describe("categoryShare", () => {
  it("把英文分類轉成中文並由多到少排序", () => {
    const library = [
      makeBook({ id: "1", categories: ["Fiction / Literary"] }),
      makeBook({ id: "2", categories: ["Fiction"] }),
      makeBook({ id: "3", categories: ["History"] }),
    ];
    expect(categoryShare(library)).toEqual([
      { name: "小說", value: 2 },
      { name: "歷史", value: 1 },
    ]);
  });

  it("沒有分類的書歸入「未分類」", () => {
    expect(categoryShare([makeBook()])).toEqual([{ name: "未分類", value: 1 }]);
  });

  it("超過 5 類時，其餘合併成「其他」", () => {
    const cats = ["Art", "Design", "Drama", "Fiction", "History", "Humor", "Music"];
    const library = cats.map((c, i) => makeBook({ id: String(i), categories: [c] }));
    const result = categoryShare(library);
    expect(result).toHaveLength(6);
    expect(result[5]).toEqual({ name: "其他", value: 2 });
  });
});

describe("doneInYear", () => {
  it("只留下該年讀完的書", () => {
    const library = [
      makeBook({ id: "a", status: "done", finishedAt: at(2026, 3, 5) }),
      makeBook({ id: "b", status: "done", finishedAt: at(2025, 12, 31) }),
      makeBook({ id: "c", status: "reading" }),
    ];
    expect(doneInYear(library, 2026).map((b) => b.id)).toEqual(["a"]);
  });
});
