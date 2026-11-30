import { formatINR } from "./dates";
import { BUCKETS, bucketLabel, type Bucket, type Note } from "./types";

export type Period = "day" | "week";

export interface BucketStat { bucket: Bucket; total: number; done: number; pending: number; share: number }

export function periodStart(period: Period, now: Date): Date {
  const d = new Date(now);
  d.setHours(0, 0, 0, 0);
  if (period === "week") d.setDate(d.getDate() - 6);
  return d;
}

/** A note counts toward a period when it was created, completed or is due in it (or is overdue and pending). */
export function inPeriod(n: Note, period: Period, now: Date): boolean {
  const start = periodStart(period, now).getTime();
  const end = new Date(now).setHours(23, 59, 59, 999) + (period === "week" ? 0 : 0);
  const t = (s?: string) => (s ? new Date(s).getTime() : NaN);
  const within = (x: number) => x >= start && x <= end;
  return within(t(n.createdAt)) || within(t(n.completedAt)) || within(t(n.due)) || (!n.completedAt && t(n.due) < start);
}

export function bucketStats(notes: Note[], period: Period, now: Date): BucketStat[] {
  const scoped = notes.filter((n) => inPeriod(n, period, now));
  const total = scoped.length || 1;
  return BUCKETS.map(({ id }) => {
    const list = scoped.filter((n) => n.bucket === id);
    const done = list.filter((n) => n.completedAt).length;
    return { bucket: id, total: list.length, done, pending: list.length - done, share: list.length / total };
  });
}

export function overdue(notes: Note[], now: Date): Note[] {
  return notes.filter((n) => !n.completedAt && n.due && new Date(n.due).getTime() < now.getTime());
}

export function lackingBucket(stats: BucketStat[]): BucketStat | undefined {
  const sorted = [...stats].sort((a, b) => a.done - b.done || a.total - b.total);
  return sorted[0];
}

export function contextPill(notes: Note[], now: Date): string {
  const weekEnd = now.getTime() + 7 * 86400000;
  const dueSum = notes
    .filter((n) => !n.completedAt && n.amount && n.due && new Date(n.due).getTime() <= weekEnd)
    .reduce((s, n) => s + (n.amount ?? 0), 0);
  const high = notes.filter((n) => !n.completedAt && n.priority === "high").length;
  const parts: string[] = [];
  if (dueSum > 0) parts.push(`${formatINR(dueSum)} due this week`);
  parts.push(high === 0 ? "No high-priority items" : `${high} high-priority item${high === 1 ? "" : "s"} pending`);
  return parts.join(" · ");
}

export function buildBriefing(name: string, notes: Note[], period: Period, now: Date): string {
  const hour = now.getHours();
  const greet = hour < 12 ? "Good morning" : "Good evening";
  const today = notes.filter((n) => {
    if (n.completedAt || !n.due) return false;
    const d = new Date(n.due);
    return d.toDateString() === now.toDateString();
  });
  const late = overdue(notes, now);
  const stats = bucketStats(notes, period, now);
  const lack = lackingBucket(stats);
  const parts = [`${greet}, ${name}.`];
  if (today.length) parts.push(`You have ${today.length} thing${today.length === 1 ? "" : "s"} today: ${today.slice(0, 3).map((n) => n.text).join("; ")}.`);
  else parts.push("Nothing is scheduled for the rest of today.");
  if (late.length) parts.push(`${late.length} item${late.length === 1 ? " is" : "s are"} overdue, starting with ${late[0]?.text ?? ""}.`);
  const money = notes.filter((n) => !n.completedAt && n.amount).reduce((s, n) => s + (n.amount ?? 0), 0);
  if (money > 0) parts.push(`Pending payments total ${money.toLocaleString("en-IN")} rupees.`);
  const done = stats.reduce((s, b) => s + b.done, 0);
  parts.push(`This ${period === "day" ? "day" : "week"} you completed ${done} card${done === 1 ? "" : "s"}.`);
  if (lack) parts.push(`Give a little attention to ${bucketLabel(lack.bucket)}; it has had the least progress.`);
  parts.push("Breathe, and take one step at a time.");
  return parts.join(" ");
}
