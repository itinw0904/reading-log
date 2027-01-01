import { useState } from "react";
import type { ChangeEvent } from "react";
import { imageToDataUrl } from "../utils/image";

interface Props {
  hasCover: boolean;
  onChange: (dataUrl: string) => void;
}

/** 拍照或從相簿選一張圖（含 iPhone 的 HEIC）當封面；沒拍好可以再選一次，新的會取代舊的。 */
export default function CoverUpload({ hasCover, onChange }: Props) {
  const [error, setError] = useState<string | null>(null);

  async function onFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      onChange(await imageToDataUrl(file));
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "上傳失敗");
    }
  }

  return (
    <>
      <label className="cover-upload">
        {hasCover ? "更換封面" : "上傳封面"}
        <input type="file" accept="image/*,.heic,.heif" onChange={onFile} hidden />
      </label>
      {error && (
        <small role="alert" className="cover-upload__error">
          {error}
        </small>
      )}
    </>
  );
}
