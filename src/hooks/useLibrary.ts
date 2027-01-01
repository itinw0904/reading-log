import { useCallback, useEffect, useState } from "react";
import { applyCategoryOrder, insertAt } from "../utils/library";
import type { BookSummary, LibraryBook, ReadingStatus } from "../types/book";

const STORAGE_KEY = "reading-log:library";

function loadLibrary(): LibraryBook[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as LibraryBook[]) : [];
  } catch {
    return [];
  }
}

export function useLibrary() {
  const [library, setLibrary] = useState<LibraryBook[]>(loadLibrary);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(library));
    } catch {
      // 瀏覽器儲存空間滿了：這次先不存，避免整個畫面壞掉（登入同步的話資料仍會傳到雲端）
    }
  }, [library]);

  const setStatus = useCallback((book: BookSummary, status: ReadingStatus) => {
    const now = new Date().toISOString();
    setLibrary((prev) => {
      const exists = prev.some((b) => b.id === book.id);
      if (!exists) {
        return [
          ...prev,
          {
            ...book,
            status,
            addedAt: now,
            finishedAt: status === "done" ? now : undefined,
            tags: [],
          },
        ];
      }
      return prev.map((b) =>
        b.id === book.id
          ? { ...b, status, finishedAt: status === "done" ? now : undefined }
          : b
      );
    });
  }, []);

  const removeBook = useCallback((id: string) => {
    setLibrary((prev) => prev.filter((b) => b.id !== id));
  }, []);

  /** 復原被移除的書，放回原本的位置。 */
  const restoreBook = useCallback((book: LibraryBook, index: number) => {
    setLibrary((prev) => insertAt(prev, book, index));
  }, []);

  const updateReview = useCallback((id: string, review: { note?: string; highlights?: string }) => {
    setLibrary((prev) => prev.map((b) => (b.id === id ? { ...b, ...review } : b)));
  }, []);

  const setPublic = useCallback((id: string, isPublic: boolean) => {
    setLibrary((prev) => prev.map((b) => (b.id === id ? { ...b, public: isPublic ? undefined : false } : b)));
  }, []);

  const setAllPublic = useCallback((isPublic: boolean) => {
    setLibrary((prev) => prev.map((b) => ({ ...b, public: isPublic ? undefined : false })));
  }, []);

  const setFinishedAt = useCallback((id: string, finishedAt: string) => {
    setLibrary((prev) => prev.map((b) => (b.id === id ? { ...b, finishedAt } : b)));
  }, []);

  const setCover = useCallback((id: string, thumbnail: string) => {
    setLibrary((prev) => prev.map((b) => (b.id === id ? { ...b, thumbnail } : b)));
  }, []);

  const setInfo = useCallback(
    (id: string, info: { title: string; authors: string[]; categories?: string[] }) => {
      setLibrary((prev) =>
        prev.map((b) => {
          if (b.id !== id) return b;
          const { categories, ...rest } = info;
          const next = { ...b, ...rest };
          if (categories !== undefined) next.categories = categories.length > 0 ? categories : undefined;
          return next;
        }),
      );
    },
    [],
  );

  const setCategoryOrder = useCallback((labels: string[]) => {
    setLibrary((prev) => applyCategoryOrder(prev, labels));
  }, []);

  /** 合併匯入的書；id 已存在的書保留目前的內容，不覆蓋。 */
  const importBooks = useCallback((books: LibraryBook[]) => {
    setLibrary((prev) => {
      const ids = new Set(prev.map((b) => b.id));
      const fresh = books.filter((b) => !ids.has(b.id));
      return fresh.length > 0 ? [...prev, ...fresh] : prev;
    });
  }, []);

  /** 整份換掉（雲端同步拉回資料時使用）。 */
  const replaceLibrary = useCallback((books: LibraryBook[]) => setLibrary(books), []);

  return {
    library,
    setStatus,
    removeBook,
    restoreBook,
    updateReview,
    setPublic,
    setAllPublic,
    setFinishedAt,
    setCover,
    setInfo,
    setCategoryOrder,
    importBooks,
    replaceLibrary,
  };
}
