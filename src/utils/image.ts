/** 把使用者選的圖片縮小成 JPEG 的 data URL（長邊最多 maxSize），存進書單不會太占空間。 */
export async function imageToDataUrl(file: File, maxSize = 260): Promise<string> {
  if (!file.type.startsWith("image/")) throw new Error("請選擇圖片檔");
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  try {
    const scale = Math.min(1, maxSize / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("無法處理這張圖片");
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/jpeg", 0.82);
  } finally {
    bitmap.close();
  }
}
