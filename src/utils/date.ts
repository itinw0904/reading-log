function pad(n: number): string {
  return String(n).padStart(2, "0");
}

/** ISO 時間 → 本地日期 "YYYY-MM-DD"（給 <input type="date"> 用）。 */
export function toDateInput(iso: string): string {
  const d = new Date(iso);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** "YYYY-MM-DD" → 本地中午 12:00 的 ISO 時間，避免時區讓日期跳到前一天。 */
export function fromDateInput(value: string): string {
  const [y, m, d] = value.split("-").map(Number);
  return new Date(y, m - 1, d, 12).toISOString();
}
