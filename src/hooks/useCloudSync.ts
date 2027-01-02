import { useCallback, useEffect, useRef, useState } from "react";
import type { LibraryBook } from "../types/book";
import { supabase } from "../lib/supabase";
import { sanitizeBooks } from "../utils/backup";
import { dropDeleted, makeBaseline, mergeWithRemote, type Baseline } from "../utils/sync";

export type SyncStatus = "off" | "syncing" | "synced" | "error";

const SYNC_USER_KEY = "reading-log:sync-user";
const BASELINE_KEY = "reading-log:sync-baseline";

/** 記下「上次同步成功時」的狀態，App 被關掉再打開時，才知道哪些修改還沒上傳。 */
function saveBaseline(uid: string, synced: Map<string, string>) {
  try {
    localStorage.setItem(BASELINE_KEY, JSON.stringify({ uid, books: makeBaseline(synced) }));
  } catch {
    // 存不進去就算了，下次開啟時以雲端為準
  }
}

function loadBaseline(uid: string): Baseline | null {
  try {
    const raw = localStorage.getItem(BASELINE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { uid?: string; books?: Baseline };
    return parsed.uid === uid && parsed.books ? parsed.books : null;
  } catch {
    return null;
  }
}

interface Options {
  userId?: string;
  library: LibraryBook[];
  replaceLibrary: (books: LibraryBook[]) => void;
}

const serialize = (b: LibraryBook) => JSON.stringify(b);

/**
 * 本機優先的雲端同步：
 * - 登入後先拉雲端資料。這個帳號第一次在這台裝置登入時，雲端與本機合併（同一本以雲端為準）；
 *   之後以雲端為準，但本機還沒上傳的新增、修改、移除會保留（例如移除後馬上關掉 App）。
 * - 書櫃變動時，和上次同步的內容比對，只上傳有差異的書、刪除被移除的書。
 * - 回到分頁時重新拉取，讓另一台裝置的修改出現。
 * - 刪掉的書會在雲端留下紀錄（deleted_books），本機殘留的舊資料不會把它帶回來。
 */
export function useCloudSync({ userId, library, replaceLibrary }: Options) {
  const [status, setStatus] = useState<SyncStatus>("off");
  const synced = useRef(new Map<string, string>()); // id -> 上次同步的內容
  const ready = useRef(false);
  const tombstones = useRef(new Set<string>()); // 雲端記錄的「已刪除書籍」id
  const hadUser = useRef(false); // 這次開啟 App 後是否登入過（網頁剛載入時 userId 也是空的，不能當成登出）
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
      // 讀取已刪除的紀錄；資料表還沒建立時不影響其他功能
      const { data: deletedRows, error: deletedError } = await supabase.from("deleted_books").select("id");
      if (deletedError) console.warn("讀取已刪除書籍紀錄失敗：", deletedError.message);
      tombstones.current = new Set((deletedRows ?? []).map((row) => String(row.id)));
      const local = libraryRef.current;
      const isFirstOnDevice = localStorage.getItem(SYNC_USER_KEY) !== uid;

      let next: LibraryBook[];
      if (isFirstOnDevice) {
        const remoteIds = new Set(remote.map((b) => b.id));
        next = [...remote, ...local.filter((b) => !remoteIds.has(b.id))];
      } else {
        next = remote;
      }

      if (!isFirstOnDevice) {
        const baseline = firstLoad ? loadBaseline(uid) : makeBaseline(synced.current);
        if (baseline) next = mergeWithRemote(remote, local, baseline);
      }

      // 被刪過的書不能再回來（包含另一台裝置本機殘留的舊資料）
      next = dropDeleted(next, tombstones.current);

      synced.current = new Map(remote.map((b) => [b.id, serialize(b)]));
      saveBaseline(uid, synced.current);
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
      // 只有「真的登出」才清除記號（登出後的本機修改，下次登入時要合併而不是被覆蓋）。
      // 網頁剛載入、還在讀取登入狀態時 userId 也是空的，這時清掉會讓每次重整都被當成第一次登入，
      // 進而把其他裝置已刪除的書又傳回雲端。
      if (hadUser.current) {
        hadUser.current = false;
        localStorage.removeItem(SYNC_USER_KEY);
      }
      return;
    }
    hadUser.current = true;
    ready.current = false;
    void Promise.resolve().then(() => {
      setStatus("syncing");
      return pull(userId, true);
    });
  }, [userId, pull]);

  // 書櫃變動 → 上傳差異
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
        // 如果是把刪過的書又加回來（例如匯入備份），先取消「已刪除」的紀錄
        const revived = upserts.map((b) => b.id).filter((id) => tombstones.current.has(id));
        if (revived.length > 0) {
          const { error } = await client.from("deleted_books").delete().in("id", revived);
          if (error) console.warn("取消已刪除紀錄失敗：", error.message);
          else revived.forEach((id) => tombstones.current.delete(id));
        }
        const { error } = await client.from("books").upsert(
          upserts.map((b) => ({ user_id: userId, id: b.id, data: b, updated_at: now })),
          { onConflict: "user_id,id" }
        );
        if (error) return setStatus("error");
        upserts.forEach((b) => synced.current.set(b.id, serialize(b)));
      }
      if (deletes.length > 0) {
        // 先記下「這些書被刪過」，再真的刪除
        const { error: markError } = await client
          .from("deleted_books")
          .upsert(deletes.map((id) => ({ user_id: userId, id, deleted_at: now })), { onConflict: "user_id,id" });
        if (markError) console.warn("記錄已刪除書籍失敗：", markError.message);
        else deletes.forEach((id) => tombstones.current.add(id));
        const { error } = await client.from("books").delete().in("id", deletes);
        if (error) return setStatus("error");
        deletes.forEach((id) => synced.current.delete(id));
      }
      saveBaseline(userId, synced.current);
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
