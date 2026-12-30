import type { BookSummary } from "../types/book";
import { cleanCover } from "../utils/cover";
import { normalizeIsbn } from "../utils/isbn";

const BASE_URL = "https://www.googleapis.com/books/v1/volumes";
const API_KEY = import.meta.env.VITE_GOOGLE_BOOKS_API_KEY;

interface VolumeItem {
  id: string;
  volumeInfo: {
    title?: string;
    authors?: string[];
    imageLinks?: { thumbnail?: string };
    description?: string;
    pageCount?: number;
    categories?: string[];
    infoLink?: string;
    publisher?: string;
    publishedDate?: string;
    language?: string;
    industryIdentifiers?: { type: string; identifier: string }[];
  };
}

interface VolumesResponse {
  items?: VolumeItem[];
}

function pickIsbn(ids?: { type: string; identifier: string }[]): string | undefined {
  return (
    ids?.find((i) => i.type === "ISBN_13")?.identifier ??
    ids?.find((i) => i.type === "ISBN_10")?.identifier
  );
}

export async function searchBooks(query: string): Promise<BookSummary[]> {
  // 輸入的是 ISBN 時，改用 isbn: 精準查詢
  const isbn = normalizeIsbn(query);
  const params = new URLSearchParams({ q: isbn ? `isbn:${isbn}` : query, maxResults: "20" });
  if (API_KEY) params.set("key", API_KEY);

  const res = await fetch(`${BASE_URL}?${params}`);

  if (res.status === 429) {
    throw new Error("搜尋次數過多，請稍後再試");
  }
  if (!res.ok) {
    throw new Error(`搜尋失敗（${res.status}）`);
  }

  const data: VolumesResponse = await res.json();

  return (data.items ?? []).map((item): BookSummary => ({
    id: item.id,
    title: item.volumeInfo.title ?? "未知書名",
    authors: item.volumeInfo.authors ?? [],
    thumbnail: item.volumeInfo.imageLinks?.thumbnail && cleanCover(item.volumeInfo.imageLinks.thumbnail),
    description: item.volumeInfo.description,
    pageCount: item.volumeInfo.pageCount,
    categories: item.volumeInfo.categories,
    infoLink: item.volumeInfo.infoLink?.replace("http://", "https://"),
    publisher: item.volumeInfo.publisher,
    publishedDate: item.volumeInfo.publishedDate,
    language: item.volumeInfo.language,
    isbn: pickIsbn(item.volumeInfo.industryIdentifiers),
  }));
}
