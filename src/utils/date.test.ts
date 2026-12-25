import { describe, expect, it } from "vitest";
import { fromDateInput, toDateInput } from "./date";

describe("date input 轉換", () => {
  it("YYYY-MM-DD 轉成 ISO 再轉回來，日期不會跳天", () => {
    for (const value of ["2026-01-01", "2026-03-05", "2026-12-31", "2024-02-29"]) {
      expect(toDateInput(fromDateInput(value))).toBe(value);
    }
  });
});
