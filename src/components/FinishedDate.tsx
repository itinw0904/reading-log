import { fromDateInput, toDateInput } from "../utils/date";

interface Props {
  finishedAt?: string;
  onChange: (iso: string) => void;
}

export default function FinishedDate({ finishedAt, onChange }: Props) {
  return (
    <label className="finished-date">
      完讀日期
      <input
        type="date"
        value={finishedAt ? toDateInput(finishedAt) : ""}
        max={toDateInput(new Date().toISOString())}
        onChange={(e) => {
          if (e.target.value) onChange(fromDateInput(e.target.value));
        }}
      />
    </label>
  );
}
