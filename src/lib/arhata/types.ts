export type Bucket = "finance" | "learning" | "work";
export type ThoughtType = "reminder" | "learning" | "idea" | "todo";
export type Priority = "high" | "normal";

export interface Note {
  id: string;
  text: string;
  bucket: Bucket;
  type: ThoughtType;
  /** ISO 8601 with timezone offset */
  due?: string;
  amount?: number;
  alertMinutes?: number;
  priority: Priority;
  createdAt: string;
  completedAt?: string;
  source: "ai" | "device";
}

export interface Profile {
  id: string;
  name: string;
}

/** Shape both the AI and the on-device engine produce before ids/timestamps are added. */
export interface ParsedThought {
  text: string;
  bucket: Bucket;
  type: ThoughtType;
  due?: string;
  amount?: number;
  alertMinutes?: number;
  priority: Priority;
}

export const BUCKETS: { id: Bucket; label: string }[] = [
  { id: "finance", label: "Personal Finance" },
  { id: "learning", label: "Learnings" },
  { id: "work", label: "Work Life" },
];

export const TYPES: { id: ThoughtType; label: string; verb: string }[] = [
  { id: "reminder", label: "Reminder", verb: "Done" },
  { id: "learning", label: "Learning", verb: "Applied" },
  { id: "idea", label: "Idea", verb: "Reviewed" },
  { id: "todo", label: "Work To-do", verb: "Done" },
];

export function completionVerb(note: Pick<Note, "bucket" | "type">): string {
  if (note.bucket === "finance" && note.type === "reminder") return "Paid";
  return TYPES.find((t) => t.id === note.type)?.verb ?? "Done";
}

export function bucketLabel(b: Bucket): string {
  return BUCKETS.find((x) => x.id === b)?.label ?? b;
}
export function typeLabel(t: ThoughtType): string {
  return TYPES.find((x) => x.id === t)?.label ?? t;
}
