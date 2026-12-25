/** Google Books 封面網址帶有 edge=curl 時，圖片右下角會出現翻頁折角；移除這個參數。 */
export function cleanCover(url: string): string {
  return url
    .replace("http://", "https://")
    .replace(/([?&])edge=curl(&|$)/, (_m, lead: string, tail: string) => (tail ? lead : ""));
}
