import { describe, expect, it } from "vitest";
import { cleanCover } from "./cover";

describe("cleanCover", () => {
  it("移除 edge=curl（折角）", () => {
    expect(cleanCover("https://books.google.com/x?id=1&edge=curl&zoom=1")).toBe(
      "https://books.google.com/x?id=1&zoom=1",
    );
  });

  it("edge=curl 在最後或最前面也能處理", () => {
    expect(cleanCover("https://a.com/x?id=1&edge=curl")).toBe("https://a.com/x?id=1");
    expect(cleanCover("https://a.com/x?edge=curl&id=1")).toBe("https://a.com/x?id=1");
  });

  it("http 改成 https", () => {
    expect(cleanCover("http://a.com/x?id=1")).toBe("https://a.com/x?id=1");
  });

  it("沒有 edge 參數時不更動", () => {
    expect(cleanCover("https://a.com/x?id=1")).toBe("https://a.com/x?id=1");
  });
});
