export type ReadingStatus = "want" | "reading" | "done";

export interface BookSummary {
  id: string;
  title: string;
  authors: string[];
  thumbnail?: string;
  description?: string;
  pageCount?: number;
  categories?: string[];
  infoLink?: string;
  publisher?: string;
  publishedDate?: string;
  language?: string;
  isbn?: string;
}

export interface LibraryBook extends BookSummary {
  status: ReadingStatus;
  addedAt: string;
  finishedAt?: string;
  note?: string;
  /** 書中的重點段落摘錄 */
  highlights?: string;
  tags: string[];
}
export const STATUS_LABELS: Record<ReadingStatus, string> = {
  want: "想讀",
  reading: "在讀",
  done: "已讀",
};