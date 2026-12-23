export type ReadingStatus = "want" | "reading" | "done";

export interface BookSummary {
  id: string;
  title: string;
  authors: string[];
  thumbnail?: string;
  description?: string;
  pageCount?: number;
  categories?: string[];
}

export interface LibraryBook extends BookSummary {
  status: ReadingStatus;
  addedAt: string;
  finishedAt?: string;
  rating?: number;
  note?: string;
  tags: string[];
}