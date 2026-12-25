import type { User } from "@supabase/supabase-js";
import type { SyncStatus } from "../hooks/useCloudSync";

interface Props {
  user: User | null;
  status: SyncStatus;
  onSignIn: () => void;
  onSignOut: () => void;
}

const STATUS_TEXT: Record<SyncStatus, string> = {
  off: "",
  syncing: "同步中…",
  synced: "已同步",
  error: "同步失敗，稍後會再試",
};

export default function AccountBar({ user, status, onSignIn, onSignOut }: Props) {
  if (!user) {
    return (
      <div className="account">
        <button type="button" onClick={onSignIn}>
          Google 登入同步
        </button>
      </div>
    );
  }
  return (
    <div className="account">
      <span
        className={status === "error" ? "account__status account__status--error" : "account__status"}
        role="status"
      >
        {STATUS_TEXT[status]}
      </span>
      <button type="button" onClick={onSignOut}>
        登出
      </button>
    </div>
  );
}
