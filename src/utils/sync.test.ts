import { describe, expect, it } from "vitest";
import type { LibraryBook } from "../types/book";
import { dropDeleted, fingerprint, mergeWithRemote, type Baseline } from "./sync";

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

describe("dropDeleted", () => {
  const a = book("a");
  const b = book("b");

  it("沒有刪除紀錄時，原樣回傳", () => {
    const list = [a, b];
    expect(dropDeleted(list, new Set())).toBe(list);
  });

  it("拿掉被刪過的書，不影響其他書", () => {
    expect(ids(dropDeleted([a, b], new Set(["b"])))).toEqual(["a"]);
  });

  it("第一次在這台裝置登入時，本機殘留的舊書不會被傳回雲端", () => {
    const remote = [a];
    const staleLocal = [a, b]; // b 已在別台裝置刪除，但這台本機還留著
    const remoteIds = new Set(remote.map((x) => x.id));
    const union = [...remote, ...staleLocal.filter((x) => !remoteIds.has(x.id))];
    expect(ids(dropDeleted(union, new Set(["b"])))).toEqual(["a"]);
  });
});
