interface Props {
  checked: boolean;
  onChange: (checked: boolean) => void;
  title: string;
}

/** 每本書一個「公開給讀者」開關。 */
export default function ShareToggle({ checked, onChange, title }: Props) {
  return (
    <label className="share-toggle">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        aria-label={`公開《${title}》給讀者`}
      />
      公開給讀者
    </label>
  );
}
