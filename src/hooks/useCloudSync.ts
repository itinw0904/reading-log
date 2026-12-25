import { useCallback, useEffect, useRef, useState } from "react";
import type { LibraryBook } from "../types/book";
import { supabase } from "../lib/supabase";
import { sanitizeBooks } from "../utils/backup";

export type SyncStatus = "off" | "syncing" | "synced" | "error";

const SYNC_USER_KEY = "reading-log:sync-user";

interface Options {
  userId?: string;
  library: LibraryBook[];
  replaceLibrary: (books: LibraryBook[]) => void;
}

const serialize = (b: LibraryBook) => JSON.stringify(b);

/**
 * 本機優先的雲端同步：
 * - 登入後先拉雲端資料。這個帳號第一次在這台裝置登入時，雲端與本機合併（同一本以雲端為準）；
 *   之後以雲端為準。
 * - 書單變動時，和上次同步的內容比對，只上傳有差異的書、刪除被移除的書。
 * - 回到分頁時重新拉取，讓另一台裝置的修改出現。
 */
export function useCloudSync({ userId, library, replaceLibrary }: Options) {
  const [status, setStatus] = useState<SyncStatus>("off");
  const synced = useRef(new Map<string, string>()); // id -> 上次同步的內容
  const ready = useRef(false);
  const libraryRef = useRef(library);
  const [tick, setTick] = useState(0); // 拉取完成後，觸發一次比對上傳

  useEffect(() => {
    libraryRef.current = library;
  }, [library]);

  const pull = useCallback(
    async (uid: string, firstLoad: boolean) => {
      if (!supabase) return;
      const { data, error } = await supabase.from("books").select("data");
      if (error) {
        setStatus("error");
        return;
      }
      const remote = sanitizeBooks((data ?? []).map((row) => row.data as unknown));
      const local = libraryRef.current;
      const isFirstOnDevice = localStorage.getItem(SYNC_USER_KEY) !== uid;

      let next: LibraryBook[];
      if (isFirstOnDevice) {
        const remoteIds = new Set(remote.map((b) => b.id));
        next = [...remote, ...local.filter((b) => !remoteIds.has(b.id))];
      } else {
        next = remote;
      }

      // 之後的拉取：本機還有尚未上傳的修改時，先不要覆蓋
      if (!firstLoad && !isFirstOnDevice) {
        const pending = local.some((b) => synced.current.get(b.id) !== serialize(b)) ||
          [...synced.current.keys()].some((id) => !local.some((b) => b.id === id));
        if (pending) return;
      }

      synced.current = new Map(remote.map((b) => [b.id, serialize(b)]));
      localStorage.setItem(SYNC_USER_KEY, uid);
      if (JSON.stringify(next) !== JSON.stringify(local)) replaceLibrary(next);
      ready.current = true;
      setStatus("synced");
      setTick((t) => t + 1);
    },
    [replaceLibrary]
  );

  // 登入 / 登出
  useEffect(() => {
    if (!supabase || !userId) {
      ready.current = false;
      synced.current = new Map();
      localStorage.removeItem(SYNC_USER_KEY); // 登出後的本機修改，下次登入時要合併而不是被覆蓋
      return;
    }
    ready.current = false;
    void Promise.resolve().then(() => {
      setStatus("syncing");
      return pull(userId, true);
    });
  }, [userId, pull]);

  // 書單變動 → 上傳差異
  useEffect(() => {
    if (!supabase || !userId || !ready.current) return;
    const client = supabase;
    const upserts = library.filter((b) => synced.current.get(b.id) !== serialize(b));
    const ids = new Set(library.map((b) => b.id));
    const deletes = [...synced.current.keys()].filter((id) => !ids.has(id));
    if (upserts.length === 0 && deletes.length === 0) return;

    void (async () => {
      setStatus("syncing");
      const now = new Date().toISOString();
      if (upserts.length > 0) {
        const { error } = await client.from("books").upsert(
          upserts.map((b) => ({ user_id: userId, id: b.id, data: b, updated_at: now })),
          { onConflict: "user_id,id" }
        );
        if (error) return setStatus("error");
        upserts.forEach((b) => synced.current.set(b.id, serialize(b)));
      }
      if (deletes.length > 0) {
        const { error } = await client.from("books").delete().in("id", deletes);
        if (error) return setStatus("error");
        deletes.forEach((id) => synced.current.delete(id));
      }
      setStatus("synced");
    })();
  }, [library, userId, tick]);

  // 回到分頁時重新拉取
  useEffect(() => {
    if (!userId) return;
    const onVisible = () => {
      if (document.visibilityState === "visible" && ready.current) void pull(userId, false);
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [userId, pull]);

  return { status: userId ? status : ("off" as SyncStatus) };
}
