import { describe, expect, it } from "vitest";
import { parseAuthors } from "./authors";

describe("parseAuthors", () => {
  it("用頓號、逗號分隔並去掉空白", () => {
    expect(parseAuthors("王小明、 李大華,Jane Doe")).toEqual(["王小明", "李大華", "Jane Doe"]);
  });
  it("空白或只有分隔符號時回傳空陣列", () => {
    expect(parseAuthors("  、 , ")).toEqual([]);
  });
});
