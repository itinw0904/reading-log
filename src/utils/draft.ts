/** 草稿有兩種：心得，和書中重點摘錄。各自存一份。 */
export type DraftKind = "note" | "highlights";

export const REVIEW_TABS: { kind: DraftKind; label: string }[] = [
  { kind: "note", label: "心得" },
  { kind: "highlights", label: "重點摘錄" },
];

const PREFIX: Record<DraftKind, string> = {
  note: "reading-log:review-draft:",
  highlights: "reading-log:highlights-draft:",
};

/** 草稿存在這個瀏覽器的 LocalStorage，不會同步到雲端；讀寫失敗（例如無痕模式）就當作沒有草稿。 */
export function loadDraft(bookId: string, kind: DraftKind = "note"): string | null {
  try {
    return localStorage.getItem(PREFIX[kind] + bookId);
  } catch {
    return null;
  }
}

/** 內容是空白時視同沒有草稿。 */
export function saveDraft(bookId: string, text: string, kind: DraftKind = "note"): void {
  try {
    if (text.trim() === "") localStorage.removeItem(PREFIX[kind] + bookId);
    else localStorage.setItem(PREFIX[kind] + bookId, text);
  } catch {
    // 存不進去就算了，不影響打字
  }
}

export function clearDraft(bookId: string, kind?: DraftKind): void {
  const kinds: DraftKind[] = kind ? [kind] : ["note", "highlights"];
  for (const k of kinds) {
    try {
      localStorage.removeItem(PREFIX[k] + bookId);
    } catch {
      // 同上
    }
  }
}

/** 草稿和已儲存的內容不一樣，才算「有未儲存的草稿」。 */
export function hasUnsavedDraft(draft: string | null, saved: string | undefined): boolean {
  return draft !== null && draft.trim() !== "" && draft !== (saved ?? "");
}
