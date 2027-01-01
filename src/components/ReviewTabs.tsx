import { REVIEW_TABS } from "../utils/draft";
import type { DraftKind } from "../utils/draft";

/** 「心得」「重點摘錄」分頁籤。 */
export default function ReviewTabs({
  active,
  onChange,
  idBase,
}: {
  active: DraftKind;
  onChange: (k: DraftKind) => void;
  idBase: string;
}) {
  return (
    <div className="tabs" role="tablist">
      {REVIEW_TABS.map((t) => (
        <button
          key={t.kind}
          id={`${idBase}-${t.kind}`}
          type="button"
          role="tab"
          aria-selected={active === t.kind}
          className={active === t.kind ? "tabs__tab tabs__tab--on" : "tabs__tab"}
          onClick={() => onChange(t.kind)}
        >
          {t.label}
        </button>
      ))}
    </div>
  );
}
