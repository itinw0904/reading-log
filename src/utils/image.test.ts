import { describe, expect, it } from "vitest";
import { isHeicFile } from "./image";

describe("isHeicFile", () => {
  it("用類型判斷 HEIC／HEIF", () => {
    expect(isHeicFile({ name: "a", type: "image/heic" })).toBe(true);
    expect(isHeicFile({ name: "a", type: "image/heif" })).toBe(true);
    expect(isHeicFile({ name: "a", type: "image/HEIC" })).toBe(true);
  });

  it("有些系統沒有類型，就看副檔名（不分大小寫）", () => {
    expect(isHeicFile({ name: "IMG_0001.HEIC", type: "" })).toBe(true);
    expect(isHeicFile({ name: "cover.heif", type: "" })).toBe(true);
  });

  it("一般圖片不是 HEIC", () => {
    expect(isHeicFile({ name: "cover.jpg", type: "image/jpeg" })).toBe(false);
    expect(isHeicFile({ name: "cover.png", type: "image/png" })).toBe(false);
    expect(isHeicFile({ name: "heic-notes.txt", type: "text/plain" })).toBe(false);
  });
});
