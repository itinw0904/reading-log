import { useEffect, useRef, useState } from "react";
import { normalizeIsbn } from "../utils/isbn";

interface Props {
  onDetect: (isbn: string) => void;
  onClose: () => void;
}

const unsupported = typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia;

function cameraMessage(e: unknown): string {
  const name = e instanceof Error ? e.name : "";
  if (name === "NotAllowedError" || name === "SecurityError") {
    return "沒有相機權限。請在瀏覽器設定允許使用相機，或直接在搜尋框輸入 ISBN。";
  }
  if (name === "NotFoundError" || name === "OverconstrainedError") {
    return "找不到可用的相機，請直接在搜尋框輸入 ISBN。";
  }
  return "相機無法啟動，請直接在搜尋框輸入 ISBN。";
}

/** 用相機掃書背的 ISBN 條碼。掃到有效的 ISBN 就呼叫 onDetect；關閉或卸載時會停止相機。 */
export default function BarcodeScanner({ onDetect, onClose }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const onDetectRef = useRef(onDetect);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    onDetectRef.current = onDetect;
  });

  useEffect(() => {
    dialogRef.current?.showModal();
    if (unsupported) return;

    let cancelled = false;
    let found = false;
    let stop: (() => void) | undefined;

    async function start() {
      try {
        // 掃描函式庫比較大，打開掃描視窗時才載入
        const [{ BrowserMultiFormatReader }, { BarcodeFormat, DecodeHintType }] = await Promise.all([
          import("@zxing/browser"),
          import("@zxing/library"),
        ]);
        const hints = new Map();
        hints.set(DecodeHintType.POSSIBLE_FORMATS, [BarcodeFormat.EAN_13]);
        const reader = new BrowserMultiFormatReader(hints);

        const controls = await reader.decodeFromConstraints(
          { video: { facingMode: { ideal: "environment" } } },
          videoRef.current!,
          (result) => {
            if (!result || found) return;
            // 書背常有兩個條碼，只收檢查碼正確、978/979 開頭的 ISBN
            const isbn = normalizeIsbn(result.getText());
            if (!isbn) return;
            found = true;
            onDetectRef.current(isbn);
          },
        );
        if (cancelled) controls.stop();
        else stop = () => controls.stop();
      } catch (e) {
        if (!cancelled) setError(cameraMessage(e));
      }
    }
    void start();

    return () => {
      cancelled = true;
      stop?.();
    };
  }, []);

  const message = unsupported
    ? "這個瀏覽器無法使用相機（需要 HTTPS 網址），請直接在搜尋框輸入 ISBN。"
    : error;

  return (
    <dialog ref={dialogRef} className="scan-dialog" aria-label="掃描 ISBN 條碼" onClose={onClose}>
      <header className="scan-dialog__head">
        <h3>掃描書背的條碼</h3>
        <button type="button" aria-label="關閉" onClick={onClose}>
          ✕
        </button>
      </header>
      {message ? (
        <p className="scan-dialog__msg" role="alert">
          {message}
        </p>
      ) : (
        <>
          <div className="scan-dialog__view">
            <video ref={videoRef} playsInline muted />
            <div className="scan-dialog__frame" aria-hidden="true" />
          </div>
          <p className="scan-dialog__hint">把 ISBN 條碼（978 開頭）放進框裡，保持穩定。</p>
        </>
      )}
    </dialog>
  );
}
