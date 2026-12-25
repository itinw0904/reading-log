/** Google Books 的簡介可能夾帶 HTML 標籤：換行轉成純文字換行，其餘標籤移除，不改動文字內容。 */
export function plainText(html: string): string {
  const withBreaks = html
    .replace(/<\s*br\s*\/?>/gi, "\n")
    .replace(/<\/\s*p\s*>/gi, "\n\n")
    .replace(/<\/\s*li\s*>/gi, "\n");
  const doc = new DOMParser().parseFromString(withBreaks, "text/html");
  return (doc.body.textContent ?? "").replace(/\n{3,}/g, "\n\n").trim();
}

const CJK = "[\\u3000-\\u303F\\u3400-\\u9FFF\\uFF00-\\uFFEF★☆●○■□◆◇…]";
const BREAK = new RegExp(`(${CJK}|\\.) +(?=${CJK})`, "g");

/**
 * Google Books 回傳的中文簡介常把換行壓成單一空格。
 * 中文字之間本來不會有空格，所以把「中文／符號 空格 中文／符號」還原成換行；
 * 英文單字之間的空格、本來就有換行的文字都不會動。
 */
export function restoreBreaks(text: string): string {
  if (text.includes("\n")) return text;
  return text.replace(BREAK, "$1\n");
}
