import { describe, expect, it } from "vitest";
import { normalizeIsbn } from "./isbn";

describe("normalizeIsbn", () => {
  it("接受 ISBN-13，也容許連字號與空白", () => {
    expect(normalizeIsbn("9780306406157")).toBe("9780306406157");
    expect(normalizeIsbn("978-0-306-40615-7")).toBe("9780306406157");
    expect(normalizeIsbn(" 978 957 331724 1 ")).toBe("9789573317241");
    expect(normalizeIsbn("9791234567896")).toBe("9791234567896");
  });

  it("接受 ISBN-10，結尾的 X 不分大小寫", () => {
    expect(normalizeIsbn("0306406152")).toBe("0306406152");
    expect(normalizeIsbn("0-8044-2957-X")).toBe("080442957X");
    expect(normalizeIsbn("080442957x")).toBe("080442957X");
  });

  it("檢查碼錯誤時回傳 null", () => {
    expect(normalizeIsbn("9780306406158")).toBeNull();
    expect(normalizeIsbn("0306406153")).toBeNull();
  });

  it("不是 978 或 979 開頭的 13 碼條碼（例如定價條碼）回傳 null", () => {
    // 檢查碼正確，但不是 ISBN 的前綴
    expect(normalizeIsbn("4710000000004")).toBeNull();
    expect(normalizeIsbn("2012345678903")).toBeNull();
  });

  it("一般搜尋字串回傳 null", () => {
    expect(normalizeIsbn("哈利波特")).toBeNull();
    expect(normalizeIsbn("")).toBeNull();
    expect(normalizeIsbn("12345")).toBeNull();
  });
});
