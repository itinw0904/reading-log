import { useCallback, useEffect, useState } from "react";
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
    localStorage.setItem(STORAGE_KEY, JSON.stringify(library));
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

  const updateNote = useCallback((id: string, note?: string) => {
    setLibrary((prev) => prev.map((b) => (b.id === id ? { ...b, note } : b)));
  }, []);

  const setFinishedAt = useCallback((id: string, finishedAt: string) => {
    setLibrary((prev) => prev.map((b) => (b.id === id ? { ...b, finishedAt } : b)));
  }, []);

  return { library, setStatus, removeBook, updateNote, setFinishedAt };
}
