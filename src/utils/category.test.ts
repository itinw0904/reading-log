import { describe, expect, it } from "vitest";
import { categoryLabel, normalizeCategory } from "./category";

describe("categoryLabel", () => {
  it("取第一層分類並轉成中文", () => {
    expect(categoryLabel("Fiction / Literary")).toBe("小說");
    expect(categoryLabel("History")).toBe("歷史");
  });

  it("對不到的分類維持原文", () => {
    expect(categoryLabel("Something Else / X")).toBe("Something Else");
  });

  it("自己輸入的類別去掉空白、斜線換成全形、最多 20 字", () => {
    expect(normalizeCategory("  科幻 / 奇幻  ")).toBe("科幻 ／ 奇幻");
    expect(normalizeCategory("   ")).toBe("");
    expect(normalizeCategory("字".repeat(30))).toHaveLength(20);
  });
});
