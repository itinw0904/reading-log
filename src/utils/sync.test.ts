import { describe, expect, it } from "vitest";
import type { LibraryBook } from "../types/book";
import { fingerprint, mergeWithRemote, type Baseline } from "./sync";

const book = (id: string, title = id): LibraryBook =>
  ({ id, title, authors: [], status: "want", addedAt: "2026-01-01", tags: [] }) as LibraryBook;

const baselineOf = (...books: LibraryBook[]): Baseline =>
  Object.fromEntries(books.map((b) => [b.id, fingerprint(JSON.stringify(b))]));

const ids = (books: LibraryBook[]) => books.map((b) => b.id);

describe("mergeWithRemote", () => {
  const a = book("a");
  const b = book("b");

  it("本機移除、還沒上傳：維持移除，不會被雲端蓋回來", () => {
    const merged = mergeWithRemote([a, b], [a], baselineOf(a, b));
    expect(ids(merged)).toEqual(["a"]);
  });

  it("本機修改、還沒上傳：保留本機版本", () => {
    const edited = { ...a, note: "新心得" };
    const merged = mergeWithRemote([a, b], [edited, b], baselineOf(a, b));
    expect(merged.find((x) => x.id === "a")?.note).toBe("新心得");
  });

  it("本機新增、還沒上傳：保留", () => {
    const c = book("c");
    const merged = mergeWithRemote([a], [a, c], baselineOf(a));
    expect(ids(merged)).toEqual(["a", "c"]);
  });

  it("另一台裝置的修改、新增、移除都會帶進來", () => {
    const remoteA = { ...a, note: "別台改的" };
    const c = book("c");
    const merged = mergeWithRemote([remoteA, c], [a, b], baselineOf(a, b));
    expect(ids(merged)).toEqual(["a", "c"]);
    expect(merged[0].note).toBe("別台改的");
  });

  it("沒有同步紀錄時，所有本機的書都視為本機新增", () => {
    const merged = mergeWithRemote([a], [b], {});
    expect(ids(merged)).toEqual(["b", "a"]);
  });
});
