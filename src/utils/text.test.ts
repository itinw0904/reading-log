// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { plainText, restoreBreaks } from "./text";

describe("plainText", () => {
  it("<br> 與 </p> 轉成換行，其餘標籤移除", () => {
    expect(plainText("<p>第一段</p><p>第二<b>段</b></p>")).toBe("第一段\n\n第二段");
    expect(plainText("甲<br>乙")).toBe("甲\n乙");
  });

  it("不會執行或保留 script 內容以外的標籤", () => {
    expect(plainText("<i>hi</i>")).toBe("hi");
  });
});

describe("restoreBreaks", () => {
  it("中文之間的單一空格還原成換行", () => {
    expect(restoreBreaks("第一段。 第二段。")).toBe("第一段。\n第二段。");
  });

  it("英文單字間的空格不動", () => {
    expect(restoreBreaks("hello world foo")).toBe("hello world foo");
  });

  it("本來就有換行的文字不動", () => {
    expect(restoreBreaks("甲。\n 乙。")).toBe("甲。\n 乙。");
  });
});
