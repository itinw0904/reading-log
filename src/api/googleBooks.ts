import type { BookSummary } from "../types/book";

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
  };
}

interface VolumesResponse {
  items?: VolumeItem[];
}

export async function searchBooks(query: string): Promise<BookSummary[]> {
  const params = new URLSearchParams({ q: query, maxResults: "20" });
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
    thumbnail: item.volumeInfo.imageLinks?.thumbnail?.replace("http://", "https://"),
    description: item.volumeInfo.description,
    pageCount: item.volumeInfo.pageCount,
    categories: item.volumeInfo.categories,
    infoLink: item.volumeInfo.infoLink?.replace("http://", "https://"),
  }));
}
