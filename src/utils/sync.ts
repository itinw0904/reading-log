import type { LibraryBook } from "../types/book";

/** 上次同步時每本書的「指紋」（id → 雜湊）。只存指紋，不重複存整本書。 */
export type Baseline = Record<string, string>;

export function fingerprint(text: string): string {
  let h = 5381;
  for (let i = 0; i < text.length; i++) h = ((h << 5) + h + text.charCodeAt(i)) | 0;
  return String(h >>> 0);
}

export function makeBaseline(books: Map<string, string>): Baseline {
  const out: Baseline = {};
  for (const [id, text] of books) out[id] = fingerprint(text);
  return out;
}

/**
 * 把雲端資料和「上次同步後本機的修改」合在一起：
 * - 本機新增、修改過的書，保留本機版本（還沒上傳）
 * - 本機移除過的書，維持移除（還沒從雲端刪掉）
 * - 其他書以雲端為準（包含另一台裝置的修改、新增與移除）
 * 這樣即使移除後很快就關掉 App、來不及上傳，下次開啟也不會被雲端資料蓋回來。
 */
export function mergeWithRemote(remote: LibraryBook[], local: LibraryBook[], baseline: Baseline): LibraryBook[] {
  const remoteById = new Map(remote.map((b) => [b.id, b]));
  const localIds = new Set(local.map((b) => b.id));
  const merged: LibraryBook[] = [];

  for (const book of local) {
    const base = baseline[book.id];
    if (base === undefined || fingerprint(JSON.stringify(book)) !== base) {
      merged.push(book); // 本機新增或修改
    } else {
      const fresh = remoteById.get(book.id);
      if (fresh) merged.push(fresh); // 沒動過：用雲端最新的；雲端已刪掉就跟著刪
    }
  }
  for (const book of remote) {
    if (!localIds.has(book.id) && baseline[book.id] === undefined) merged.push(book); // 另一台新增的
  }
  return merged;
}

/**
 * 拿掉「已經被刪除過」的書。
 * 雲端會記下每一本被刪掉的書（deleted_books）。如果某台裝置的本機還留著舊資料，
 * 第一次登入或登出再登入時，那本書看起來像「本機新增」，會被傳回雲端；有了這份紀錄就能認出它。
 */
export function dropDeleted(books: LibraryBook[], deletedIds: ReadonlySet<string>): LibraryBook[] {
  if (deletedIds.size === 0) return books;
  return books.filter((b) => !deletedIds.has(b.id));
}
