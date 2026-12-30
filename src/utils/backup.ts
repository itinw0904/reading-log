import { STATUS_LABELS } from "../types/book";
import type { LibraryBook, ReadingStatus } from "../types/book";

const APP_NAME = "reading-log";
const VERSION = 1;

interface BackupFile {
  app: typeof APP_NAME;
  version: number;
  exportedAt: string;
  books: LibraryBook[];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function str(value: unknown): string | undefined {
  return typeof value === "string" && value !== "" ? value : undefined;
}

function num(value: unknown): number | undefined {
  return typeof value === "number" && Number.isFinite(value) ? value : undefined;
}

/** 評分只接受 1～5 的整數。 */
function rating(value: unknown): number | undefined {
  return typeof value === "number" && Number.isInteger(value) && value >= 1 && value <= 5
    ? value
    : undefined;
}

function strList(value: unknown): string[] | undefined {
  if (!Array.isArray(value)) return undefined;
  const list = value.filter((v): v is string => typeof v === "string");
  return list.length > 0 ? list : undefined;
}

/** 只保留已知欄位，並檢查必要欄位；不合格的書回傳 null。 */
function toBook(raw: unknown): LibraryBook | null {
  if (!isRecord(raw)) return null;
  const id = str(raw.id);
  const title = str(raw.title);
  const addedAt = str(raw.addedAt);
  const status = raw.status;
  if (!id || !title || !addedAt) return null;
  if (typeof status !== "string" || !(status in STATUS_LABELS)) return null;

  return {
    id,
    title,
    authors: strList(raw.authors) ?? [],
    thumbnail: str(raw.thumbnail),
    description: str(raw.description),
    pageCount: num(raw.pageCount),
    categories: strList(raw.categories),
    infoLink: str(raw.infoLink),
    publisher: str(raw.publisher),
    publishedDate: str(raw.publishedDate),
    language: str(raw.language),
    isbn: str(raw.isbn),
    status: status as ReadingStatus,
    addedAt,
    finishedAt: str(raw.finishedAt),
    rating: rating(raw.rating),
    note: str(raw.note),
    tags: strList(raw.tags) ?? [],
  };
}

/** 清理來自外部（備份檔、雲端）的資料，只留下格式正確的書。 */
export function sanitizeBooks(raw: unknown[]): LibraryBook[] {
  return raw.map(toBook).filter((b): b is LibraryBook => b !== null);
}

export function buildBackup(library: LibraryBook[]): string {
  const data: BackupFile = {
    app: APP_NAME,
    version: VERSION,
    exportedAt: new Date().toISOString(),
    books: library,
  };
  return JSON.stringify(data, null, 2);
}

export function backupFileName(date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `reading-log-${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}.json`;
}

export function downloadBackup(library: LibraryBook[]): void {
  const blob = new Blob([buildBackup(library)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = backupFileName();
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

/** 解析備份檔內容。格式不對時丟出 Error，訊息可直接顯示給使用者。 */
export function parseBackup(text: string): LibraryBook[] {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error("這不是有效的 JSON 檔案");
  }
  const rawBooks = Array.isArray(data) ? data : isRecord(data) ? data.books : undefined;
  if (!Array.isArray(rawBooks)) throw new Error("找不到書單資料，請確認是從本網站匯出的備份檔");

  const books = sanitizeBooks(rawBooks);
  if (rawBooks.length > 0 && books.length === 0) {
    throw new Error("備份檔裡沒有可以讀取的書");
  }
  return books;
}
