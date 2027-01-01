/** iPhone 拍的 HEIC/HEIF 照片：有些瀏覽器（例如 Chrome）讀不了，需要另外轉檔。 */
export function isHeicFile(file: { name: string; type: string }): boolean {
  return /^image\/hei[cf]/i.test(file.type) || /\.hei[cf]$/i.test(file.name);
}

function decode(blob: Blob): Promise<ImageBitmap> {
  return createImageBitmap(blob, { imageOrientation: "from-image" });
}

async function toBitmap(file: File): Promise<ImageBitmap> {
  if (!isHeicFile(file)) return decode(file);
  try {
    return await decode(file); // Safari 等瀏覽器可以直接讀
  } catch {
    try {
      // 轉檔用的函式庫很大，真的遇到 HEIC 才載入
      const { heicTo } = await import("heic-to");
      const jpeg = await heicTo({ blob: file, type: "image/jpeg", quality: 0.9 });
      return await decode(jpeg);
    } catch {
      throw new Error("無法讀取這張 HEIC 圖片，請改選 JPG 或 PNG");
    }
  }
}

/** 把使用者選的圖片縮小成 JPEG 的 data URL（長邊最多 maxSize），存進書櫃不會太占空間。 */
export async function imageToDataUrl(file: File, maxSize = 1000): Promise<string> {
  if (!file.type.startsWith("image/") && !isHeicFile(file)) throw new Error("請選擇圖片檔");
  const bitmap = await toBitmap(file);
  try {
    const scale = Math.min(1, maxSize / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("無法處理這張圖片");
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/jpeg", 0.8);
  } finally {
    bitmap.close();
  }
}
