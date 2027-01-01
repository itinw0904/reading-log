import { describe, expect, it } from "vitest";
import { backupFileName, buildBackup, parseBackup, sanitizeBooks } from "./backup";
import { makeBook } from "./testHelpers";

describe("buildBackup / parseBackup", () => {
  it("匯出再匯入，內容一致", () => {
    const library = [
      makeBook({
        id: "1",
        title: "一本書",
        authors: ["作者"],
        status: "done",
        finishedAt: "2026-03-05T04:00:00.000Z",
        note: "心得",
        tags: ["a"],
      }),
      makeBook({ id: "2", title: "另一本" }),
    ];
    expect(parseBackup(buildBackup(library))).toEqual(
      library.map((b) => JSON.parse(JSON.stringify(b))),
    );
  });

  it("備份檔帶有 app 名稱與版本", () => {
    const data = JSON.parse(buildBackup([]));
    expect(data.app).toBe("reading-log");
    expect(data.version).toBe(1);
    expect(data.books).toEqual([]);
  });

  it("也接受單純的書陣列", () => {
    const books = parseBackup(JSON.stringify([makeBook({ id: "x" })]));
    expect(books.map((b) => b.id)).toEqual(["x"]);
  });

  it("不是 JSON 時丟出可顯示的錯誤", () => {
    expect(() => parseBackup("hello")).toThrow("這不是有效的 JSON 檔案");
  });

  it("找不到書櫃資料時丟出錯誤", () => {
    expect(() => parseBackup(JSON.stringify({ foo: 1 }))).toThrow("找不到書櫃資料");
    expect(() => parseBackup("123")).toThrow("找不到書櫃資料");
  });

  it("有資料但沒有任何一本合格時丟出錯誤", () => {
    expect(() => parseBackup(JSON.stringify([{ id: "1" }]))).toThrow("沒有可以讀取的書");
  });

  it("空書櫃是合法的", () => {
    expect(parseBackup(JSON.stringify({ books: [] }))).toEqual([]);
  });
});

describe("sanitizeBooks", () => {
  it("丟掉缺少必要欄位或狀態不合法的書", () => {
    const result = sanitizeBooks([
      makeBook({ id: "ok" }),
      { id: "no-title", status: "want", addedAt: "2026-01-01" },
      { id: "bad-status", title: "t", status: "finished", addedAt: "2026-01-01" },
      null,
      "string",
      [],
    ]);
    expect(result.map((b) => b.id)).toEqual(["ok"]);
  });

  it("只保留已知欄位，並修正型別錯誤的欄位", () => {
    const [book] = sanitizeBooks([
      {
        ...makeBook({ id: "1" }),
        evil: "<script>",
        pageCount: "300",
        authors: ["甲", 5, "乙"],
      },
    ]);
    expect(book).not.toHaveProperty("evil");
    expect(book.pageCount).toBeUndefined();
    expect(book.authors).toEqual(["甲", "乙"]);
  });
});

describe("backupFileName", () => {
  it("檔名帶日期，月日補零", () => {
    expect(backupFileName(new Date(2026, 0, 5))).toBe("reading-log-2026-01-05.json");
  });
});

describe("categoryRank", () => {
  it("備份與雲端資料會保留類別順序（categoryRank）", () => {
    const books = sanitizeBooks([
      { id: "1", title: "書", addedAt: "2026-01-01", status: "want", categoryRank: 2 },
      { id: "2", title: "書二", addedAt: "2026-01-01", status: "want", categoryRank: "x" },
    ]);
    expect(books[0].categoryRank).toBe(2);
    expect(books[1].categoryRank).toBeUndefined();
  });
});
