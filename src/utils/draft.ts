const PREFIX = "reading-log:review-draft:";

/** 心得草稿存在這個瀏覽器的 LocalStorage，不會同步到雲端；讀寫失敗（例如無痕模式）就當作沒有草稿。 */
export function loadDraft(bookId: string): string | null {
  try {
    return localStorage.getItem(PREFIX + bookId);
  } catch {
    return null;
  }
}

/** 內容是空白時視同沒有草稿。 */
export function saveDraft(bookId: string, text: string): void {
  try {
    if (text.trim() === "") localStorage.removeItem(PREFIX + bookId);
    else localStorage.setItem(PREFIX + bookId, text);
  } catch {
    // 存不進去就算了，不影響打字
  }
}

export function clearDraft(bookId: string): void {
  try {
    localStorage.removeItem(PREFIX + bookId);
  } catch {
    // 同上
  }
}

/** 草稿和已儲存的心得不一樣，才算「有未儲存的草稿」。 */
export function hasUnsavedDraft(draft: string | null, saved: string | undefined): boolean {
  return draft !== null && draft.trim() !== "" && draft !== (saved ?? "");
}
