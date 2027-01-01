// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from "vitest";
import { clearDraft, hasUnsavedDraft, loadDraft, saveDraft } from "./draft";

beforeEach(() => localStorage.clear());

describe("心得草稿", () => {
  it("存了之後可以讀回來，每本書各自一份", () => {
    saveDraft("a", "草稿 A");
    saveDraft("b", "草稿 B");
    expect(loadDraft("a")).toBe("草稿 A");
    expect(loadDraft("b")).toBe("草稿 B");
  });

  it("沒存過的書沒有草稿", () => {
    expect(loadDraft("none")).toBeNull();
  });

  it("內容清空（只剩空白）時，草稿會被移除", () => {
    saveDraft("a", "有字");
    saveDraft("a", "   ");
    expect(loadDraft("a")).toBeNull();
  });

  it("clearDraft 會移除草稿，不影響其他書", () => {
    saveDraft("a", "A");
    saveDraft("b", "B");
    clearDraft("a");
    expect(loadDraft("a")).toBeNull();
    expect(loadDraft("b")).toBe("B");
  });
});

describe("hasUnsavedDraft", () => {
  it("草稿與已儲存的心得不同才算未儲存", () => {
    expect(hasUnsavedDraft("新的", "舊的")).toBe(true);
    expect(hasUnsavedDraft("新的", undefined)).toBe(true);
    expect(hasUnsavedDraft("一樣", "一樣")).toBe(false);
  });

  it("沒有草稿或只有空白，都不算", () => {
    expect(hasUnsavedDraft(null, "舊的")).toBe(false);
    expect(hasUnsavedDraft("  ", undefined)).toBe(false);
  });
});

describe("重點摘錄草稿", () => {
  it("和心得草稿各自獨立", () => {
    saveDraft("a", "心得草稿");
    saveDraft("a", "摘錄草稿", "highlights");
    expect(loadDraft("a")).toBe("心得草稿");
    expect(loadDraft("a", "highlights")).toBe("摘錄草稿");
  });

  it("clearDraft 沒指定種類時，兩種都清掉", () => {
    saveDraft("a", "心得草稿");
    saveDraft("a", "摘錄草稿", "highlights");
    clearDraft("a");
    expect(loadDraft("a")).toBeNull();
    expect(loadDraft("a", "highlights")).toBeNull();
  });
});
