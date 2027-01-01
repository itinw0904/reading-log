/** 專屬網址的代號：3～30 個小寫英文字母、數字或連字號。 */
export const SLUG_PATTERN = /^[a-z0-9-]{3,30}$/;

export function normalizeSlug(input: string): string {
  return input.trim().toLowerCase();
}

export function isValidSlug(slug: string): boolean {
  return SLUG_PATTERN.test(slug);
}

/** 從網址的 ?view=代號 取出代號；沒有或格式不對就回傳 null。 */
export function slugFromSearch(search: string): string | null {
  const raw = new URLSearchParams(search).get("view");
  if (raw === null) return null;
  const slug = normalizeSlug(raw);
  return isValidSlug(slug) ? slug : null;
}

export function shareUrl(origin: string, slug: string): string {
  return `${origin}/?view=${slug}`;
}
