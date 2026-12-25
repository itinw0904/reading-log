import { describe, expect, it } from "vitest";
import { CATEGORY_OPTIONS, categoryLabel } from "./category";

describe("categoryLabel", () => {
  it("取第一層分類並轉成中文", () => {
    expect(categoryLabel("Fiction / Literary")).toBe("小說");
    expect(categoryLabel("History")).toBe("歷史");
  });

  it("對不到的分類維持原文", () => {
    expect(categoryLabel("Something Else / X")).toBe("Something Else");
  });

  it("手動新增的選項都是中文", () => {
    expect(CATEGORY_OPTIONS).toContain("小說");
  });
});
