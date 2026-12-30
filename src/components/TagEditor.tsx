import { useState } from "react";
import type { KeyboardEvent } from "react";
import { addTag, MAX_TAGS } from "../utils/library";

interface Props {
  tags: string[];
  onChange: (tags: string[]) => void;
}

export default function TagEditor({ tags, onChange }: Props) {
  const [draft, setDraft] = useState("");

  function commit() {
    if (draft.trim()) onChange(addTag(tags, draft));
    setDraft("");
  }

  function onKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    // 注音等輸入法選字時按 Enter 不算送出
    if (e.key === "Enter" && !e.nativeEvent.isComposing) {
      e.preventDefault();
      commit();
    }
  }

  return (
    <div className="tag-editor">
      {tags.length > 0 && (
        <ul className="tag-editor__list">
          {tags.map((tag) => (
            <li key={tag}>
              {tag}
              <button
                type="button"
                aria-label={`移除標籤 ${tag}`}
                onClick={() => onChange(tags.filter((t) => t !== tag))}
              >
                ✕
              </button>
            </li>
          ))}
        </ul>
      )}
      {tags.length < MAX_TAGS && (
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={onKeyDown}
          onBlur={commit}
          placeholder="+ 加標籤"
          aria-label="新增標籤"
          maxLength={20}
        />
      )}
    </div>
  );
}
