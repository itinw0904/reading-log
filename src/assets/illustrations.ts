import arcBooksUrl from "./arc-books.png";
import booksRowUrl from "./books-row.png";
import twoBooksUrl from "./two-books.png";
import openBookYellowUrl from "./open-book-yellow.png";
import giftBooksUrl from "./gift-books.png";

/** 插圖連同原始尺寸，畫面載入時才能先預留位置，不會跳動。 */
export interface Illustration {
  src: string;
  width: number;
  height: number;
}

export const arcBooks: Illustration = { src: arcBooksUrl, width: 112, height: 89 };
export const booksRow: Illustration = { src: booksRowUrl, width: 107, height: 78 };
export const twoBooks: Illustration = { src: twoBooksUrl, width: 151, height: 240 };
export const openBookYellow: Illustration = { src: openBookYellowUrl, width: 104, height: 89 };
export const giftBooks: Illustration = { src: giftBooksUrl, width: 200, height: 226 };
