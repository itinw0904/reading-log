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
  /** 是否公開給一般讀者看（瀏覽模式）。沒設定就是公開，只有明確設成 false 才不公開。 */
  public?: boolean;
  /** 這本書的類別在書櫃裡的排序（數字越小越前面）。同一類別的書數字相同；讀者看到的順序也依這個。 */
  categoryRank?: number;
  tags: string[];
}
export const STATUS_LABELS: Record<ReadingStatus, string> = {
  want: "想讀",
  reading: "在讀",
  done: "已讀",
};