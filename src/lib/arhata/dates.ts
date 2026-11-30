const pad = (n: number) => String(Math.abs(n)).padStart(2, "0");

/** Local ISO string with offset, e.g. 2026-11-30T18:00:00+05:30 */
export function toLocalISO(d: Date): string {
  const off = -d.getTimezoneOffset();
  const sign = off >= 0 ? "+" : "-";
  return (
    `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}` +
    `T${pad(d.getHours())}:${pad(d.getMinutes())}:00` +
    `${sign}${pad(Math.floor(Math.abs(off) / 60))}:${pad(Math.abs(off) % 60)}`
  );
}

export function formatDue(iso: string, now = new Date()): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const day = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const diffDays = Math.round((day(d) - day(now)) / 86400000);
  const time = d.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" });
  const rel =
    diffDays === 0 ? "Today" : diffDays === 1 ? "Tomorrow" : diffDays === -1 ? "Yesterday"
    : diffDays > 1 && diffDays < 7 ? d.toLocaleDateString("en-IN", { weekday: "long" })
    : d.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
  return `${rel} · ${time}`;
}

export function formatAlert(min: number): string {
  if (min % 1440 === 0) return `Alert ${min / 1440}d before`;
  if (min % 60 === 0) return `Alert ${min / 60}h before`;
  return `Alert ${min}m before`;
}

export const formatINR = (n: number) => "₹" + n.toLocaleString("en-IN", { maximumFractionDigits: 2 });
