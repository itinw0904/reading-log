function isValidIsbn13(s: string): boolean {
  if (!s.startsWith("978") && !s.startsWith("979")) return false;
  let sum = 0;
  for (let i = 0; i < 13; i++) sum += Number(s[i]) * (i % 2 === 0 ? 1 : 3);
  return sum % 10 === 0;
}

function isValidIsbn10(s: string): boolean {
  let sum = 0;
  for (let i = 0; i < 10; i++) {
    const digit = s[i] === "X" ? 10 : Number(s[i]);
    sum += digit * (10 - i);
  }
  return sum % 11 === 0;
}

/**
 * 判斷輸入是不是 ISBN：容許空白與連字號，並檢查碼驗證。
 * 是的話回傳乾淨的 ISBN（10 或 13 碼），不是就回傳 null。
 * 掃條碼時可以靠檢查碼過濾掉書背上的其他條碼（例如定價條碼）。
 */
export function normalizeIsbn(input: string): string | null {
  const s = input.replace(/[\s-]/g, "").toUpperCase();
  if (/^\d{13}$/.test(s)) return isValidIsbn13(s) ? s : null;
  if (/^\d{9}[\dX]$/.test(s)) return isValidIsbn10(s) ? s : null;
  return null;
}
