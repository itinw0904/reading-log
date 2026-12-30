import { describe, expect, it } from "vitest";
import { cleanCover, coverSources } from "./cover";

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

describe("coverSources", () => {
  it("先用書本自己的封面，再用 Open Library", () => {
    expect(coverSources({ thumbnail: "http://a.com/x?edge=curl", isbn: "9789573317241" })).toEqual([
      "https://a.com/x",
      "https://covers.openlibrary.org/b/isbn/9789573317241-M.jpg?default=false",
    ]);
  });

  it("沒有封面但有 ISBN 時，只用 Open Library", () => {
    expect(coverSources({ isbn: "9789573317241" })).toHaveLength(1);
  });

  it("什麼都沒有時回傳空陣列", () => {
    expect(coverSources({})).toEqual([]);
  });

  it("使用者自己上傳的圖（data URL）不會被改動", () => {
    const dataUrl = "data:image/jpeg;base64,AAAA";
    expect(coverSources({ thumbnail: dataUrl })).toEqual([dataUrl]);
  });
});
