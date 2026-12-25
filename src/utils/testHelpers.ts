import type { LibraryBook } from "../types/book";

/** 測試用：建立一本最小可用的書，需要的欄位再覆蓋。 */
export function makeBook(overrides: Partial<LibraryBook> = {}): LibraryBook {
  return {
    id: "b1",
    title: "測試書",
    authors: [],
    status: "want",
    addedAt: "2026-01-01T00:00:00.000Z",
    tags: [],
    ...overrides,
  };
}
