/** 把輸入框的作者文字拆成陣列：用頓號、逗號或換行分隔，去掉空白與空項目。 */
export function parseAuthors(text: string): string[] {
  return text
    .split(/[、,，;；\n]/)
    .map((s) => s.trim())
    .filter(Boolean);
}
