import { describe, expect, it } from "vitest";
import { isValidSlug, normalizeSlug, shareUrl, slugFromSearch } from "./slug";

describe("代號", () => {
  it("3～30 個小寫英文、數字、連字號才算有效", () => {
    expect(isValidSlug("yiting")).toBe(true);
    expect(isValidSlug("my-books-2027")).toBe(true);
    expect(isValidSlug("ab")).toBe(false);
    expect(isValidSlug("a".repeat(31))).toBe(false);
    expect(isValidSlug("Yiting")).toBe(false);
    expect(isValidSlug("小明的書")).toBe(false);
    expect(isValidSlug("a b c")).toBe(false);
    expect(isValidSlug("a_b_c")).toBe(false);
  });

  it("輸入時自動去空白、轉小寫", () => {
    expect(normalizeSlug("  Yiting ")).toBe("yiting");
  });

  it("從網址取出代號，格式不對就當作沒有", () => {
    expect(slugFromSearch("?view=yiting")).toBe("yiting");
    expect(slugFromSearch("?view=YITING")).toBe("yiting");
    expect(slugFromSearch("")).toBeNull();
    expect(slugFromSearch("?view=")).toBeNull();
    expect(slugFromSearch("?view=../etc")).toBeNull();
  });

  it("組出分享連結", () => {
    expect(shareUrl("https://example.com", "yiting")).toBe("https://example.com/?view=yiting");
  });
});
