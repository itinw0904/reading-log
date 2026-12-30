/** Google Books 封面網址帶有 edge=curl 時，圖片右下角會出現翻頁折角；移除這個參數。 */
export function cleanCover(url: string): string {
  return url
    .replace("http://", "https://")
    .replace(/([?&])edge=curl(&|$)/, (_m, lead: string, tail: string) => (tail ? lead : ""));
}

/** Google Books 沒有封面時的備援：Open Library 用 ISBN 找封面，查不到會回 404（default=false）。 */
export function openLibraryCover(isbn: string): string {
  return `https://covers.openlibrary.org/b/isbn/${isbn}-M.jpg?default=false`;
}

/** 依序嘗試的封面來源：書本自己的封面 → Open Library（需要 ISBN）。 */
export function coverSources(book: { thumbnail?: string; isbn?: string }): string[] {
  const sources: string[] = [];
  if (book.thumbnail) sources.push(cleanCover(book.thumbnail));
  if (book.isbn) sources.push(openLibraryCover(book.isbn));
  return sources;
}
