import { describe, expect, it } from "vitest";
import { addTag, allTags, applyCategoryOrder, categoryOrder, groupByCategory, insertAt, normalizeTag, usedCategories, viewBooks } from "./library";
import type { LibraryView } from "./library";
import { makeBook } from "./testHelpers";

const base: LibraryView = { status: "all", query: "", tag: null, sort: "added" };

const library = [
  makeBook({ id: "1", title: "乙書", authors: ["王小明"], status: "done", addedAt: "2026-01-01", finishedAt: "2026-03-01", tags: ["小說"], note: "很感動" }),
  makeBook({ id: "2", title: "甲書", authors: ["Alice"], status: "reading", addedAt: "2026-02-01", tags: ["小說", "翻譯"] }),
  makeBook({ id: "3", title: "丙書", authors: [], status: "done", addedAt: "2026-03-01", finishedAt: "2026-05-01" }),
];

const ids = (books: { id: string }[]) => books.map((b) => b.id);

describe("normalizeTag / addTag", () => {
  it("去掉空白與開頭的 #，空的回傳 null", () => {
    expect(normalizeTag("  #  推理   小說 ")).toBe("推理 小說");
    expect(normalizeTag("   ")).toBeNull();
    expect(normalizeTag("#")).toBeNull();
  });

  it("太長的標籤會截斷", () => {
    expect(normalizeTag("a".repeat(50))).toHaveLength(20);
  });

  it("不分大小寫去重，並限制最多 10 個", () => {
    expect(addTag(["Fiction"], "fiction")).toEqual(["Fiction"]);
    expect(addTag(["a"], "b")).toEqual(["a", "b"]);
    const full = Array.from({ length: 10 }, (_, i) => `t${i}`);
    expect(addTag(full, "新的")).toBe(full);
  });
});

describe("allTags", () => {
  it("用得多的在前面", () => {
    expect(allTags(library)).toEqual(["小說", "翻譯"]);
  });
});

describe("viewBooks 篩選", () => {
  it("依狀態篩選", () => {
    expect(ids(viewBooks(library, { ...base, status: "done" }))).toEqual(["3", "1"]);
  });

  it("關鍵字搜尋書名、作者（不分大小寫）、心得、標籤", () => {
    expect(ids(viewBooks(library, { ...base, query: "甲" }))).toEqual(["2"]);
    expect(ids(viewBooks(library, { ...base, query: "alice" }))).toEqual(["2"]);
    expect(ids(viewBooks(library, { ...base, query: "感動" }))).toEqual(["1"]);
    expect(ids(viewBooks(library, { ...base, query: "翻譯" }))).toEqual(["2"]);
  });

  it("標籤篩選，且可以和狀態、關鍵字一起用", () => {
    expect(ids(viewBooks(library, { ...base, tag: "小說" }))).toEqual(["2", "1"]);
    expect(ids(viewBooks(library, { ...base, tag: "小說", status: "done" }))).toEqual(["1"]);
    expect(ids(viewBooks(library, { ...base, tag: "小說", query: "乙" }))).toEqual(["1"]);
  });

  it("不會改動原本的陣列順序", () => {
    const before = ids(library);
    viewBooks(library, { ...base, sort: "title" });
    expect(ids(library)).toEqual(before);
  });
});

describe("viewBooks 排序", () => {
  it("最近加入在前", () => {
    expect(ids(viewBooks(library, base))).toEqual(["3", "2", "1"]);
  });

  it("依書名（用英文書名測試，中文排序規則各瀏覽器不同）", () => {
    const books = [
      makeBook({ id: "c", title: "cherry" }),
      makeBook({ id: "a", title: "Apple" }),
      makeBook({ id: "b", title: "banana" }),
    ];
    expect(ids(viewBooks(books, { ...base, sort: "title" }))).toEqual(["a", "b", "c"]);
  });

  it("依完讀日期，沒有日期的排最後", () => {
    expect(ids(viewBooks(library, { ...base, sort: "finished" }))).toEqual(["3", "1", "2"]);
  });
});

describe("insertAt", () => {
  const list = [makeBook({ id: "a" }), makeBook({ id: "b" }), makeBook({ id: "c" })];
  const x = makeBook({ id: "x" });

  it("插回原本的位置", () => {
    expect(ids(insertAt(list, x, 1))).toEqual(["a", "x", "b", "c"]);
  });

  it("位置超出範圍時放到最前或最後", () => {
    expect(ids(insertAt(list, x, -5))).toEqual(["x", "a", "b", "c"]);
    expect(ids(insertAt(list, x, 99))).toEqual(["a", "b", "c", "x"]);
  });

  it("id 已經存在就不重複加入", () => {
    expect(insertAt(list, makeBook({ id: "b" }), 0)).toBe(list);
  });

  it("不會改動原本的陣列", () => {
    insertAt(list, x, 0);
    expect(ids(list)).toEqual(["a", "b", "c"]);
  });
});

describe("依類別分組", () => {
  it("同類別的書一組，類別依序排列，未分類放最後，組內維持原順序", () => {
    const books = [
      makeBook({ id: "none", title: "無分類" }),
      makeBook({ id: "h", title: "歷史書", categories: ["History"] }),
      makeBook({ id: "f2", title: "B小說", categories: ["Fiction / Literary"] }),
      makeBook({ id: "f1", title: "A小說", categories: ["小說"] }),
      makeBook({ id: "c", title: "自訂", categories: ["我的最愛"] }),
    ];
    const groups = groupByCategory(books);
    expect(groups[groups.length - 1].label).toBe("未分類");
    expect(groups.find((g) => g.label === "小說")?.books.map((b) => b.id)).toEqual(["f2", "f1"]);
    expect(groups.map((g) => g.label)).toContain("我的最愛");
    expect(groups.map((g) => g.label)).toContain("歷史");
  });

  it("usedCategories 列出用過的類別，用得多的在前", () => {
    const books = [
      makeBook({ id: "1", categories: ["小說"] }),
      makeBook({ id: "2", categories: ["History"] }),
      makeBook({ id: "3", categories: ["歷史"] }),
      makeBook({ id: "4" }),
    ];
    expect(usedCategories(books)).toEqual(["歷史", "小說"]);
  });
});

describe("類別順序", () => {
  const books = [
    makeBook({ id: "h", title: "歷史書", categories: ["History"] }),
    makeBook({ id: "f", title: "小說書", categories: ["Fiction"] }),
    makeBook({ id: "c", title: "自訂書", categories: ["我的最愛"] }),
    makeBook({ id: "n", title: "無分類" }),
  ];

  it("applyCategoryOrder 依順序設定 categoryRank，groupByCategory 就照這個順序，未分類仍在最後", () => {
    const ordered = applyCategoryOrder(books, ["我的最愛", "歷史", "小說"]);
    expect(groupByCategory(ordered).map((g) => g.label)).toEqual(["我的最愛", "歷史", "小說", "未分類"]);
    expect(categoryOrder(ordered)).toEqual(["我的最愛", "歷史", "小說"]);
  });

  it("沒排過的類別排在排過的後面；順序沒變的書維持同一個物件", () => {
    const ordered = applyCategoryOrder(books, ["歷史", "小說"]);
    expect(groupByCategory(ordered).map((g) => g.label)).toEqual(["歷史", "小說", "我的最愛", "未分類"]);
    const again = applyCategoryOrder(ordered, ["歷史", "小說"]);
    expect(again[0]).toBe(ordered[0]);
  });
});
