import { toLocalISO } from "./dates";
import type { Bucket, ParsedThought, ThoughtType } from "./types";

const WEEKDAYS = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];

/** Split a run-on memo into discrete thoughts. */
export function splitThoughts(input: string): string[] {
  return input
    .replace(/\s+/g, " ")
    .split(/(?<=[.!?।])\s+|\n+|;\s*|\s+(?:and also|also|plus|another thing is|another thing|then)\s+/i)
    .map((s) => s.trim().replace(/^[,.\s-]+|[,\s]+$/g, ""))
    .filter((s) => s.replace(/[^\p{L}\p{N}]/gu, "").length > 2);
}

export function extractAmount(s: string): number | undefined {
  const re =
    /(?:₹|\brs\.?|\binr)\s?(\d[\d,]*(?:\.\d+)?)\s?(k|lakh|lakhs)?\b|(\d[\d,]*(?:\.\d+)?)\s?(k|lakh|lakhs)?\s?(?:rupees|rs\b|inr\b|bucks)/i;
  const m = s.match(re);
  if (!m) return undefined;
  const num = parseFloat((m[1] ?? m[3] ?? "").replace(/,/g, ""));
  if (Number.isNaN(num)) return undefined;
  const unit = (m[2] ?? m[4] ?? "").toLowerCase();
  return unit === "k" ? num * 1000 : unit.startsWith("lakh") ? num * 100000 : num;
}

export function extractAlertMinutes(s: string): number | undefined {
  const m = s.match(
    /(?:alert|remind|notify|ping)\s+me\s+(\d+|an?|one|two|three)\s*(min(?:ute)?s?|m|hours?|hrs?|h|days?|d)\s+(?:before|earlier|prior)/i,
  );
  if (!m) return undefined;
  const words: Record<string, number> = { a: 1, an: 1, one: 1, two: 2, three: 3 };
  const raw = (m[1] ?? "").toLowerCase();
  const n = words[raw] ?? parseInt(raw, 10);
  const u = (m[2] ?? "").toLowerCase();
  if (u.startsWith("d")) return n * 1440;
  if (u.startsWith("h")) return n * 60;
  return n;
}

function extractTime(s: string): { h: number; m: number } | undefined {
  const m = s.match(/\b(?:at\s+)?(\d{1,2})(?::(\d{2}))?\s*(am|pm|a\.m\.|p\.m\.)/i) ?? s.match(/\bat\s+(\d{1,2}):(\d{2})\b/i);
  if (m) {
    let h = parseInt(m[1] ?? "0", 10);
    const min = parseInt(m[2] ?? "0", 10);
    const ap = (m[3] ?? "").toLowerCase();
    if (ap.startsWith("p") && h < 12) h += 12;
    if (ap.startsWith("a") && h === 12) h = 0;
    if (h > 23 || min > 59) return undefined;
    return { h, m: min };
  }
  if (/\bnoon\b/i.test(s)) return { h: 12, m: 0 };
  if (/\btonight\b/i.test(s)) return { h: 20, m: 0 };
  if (/\bmorning\b/i.test(s)) return { h: 9, m: 0 };
  if (/\bevening\b/i.test(s)) return { h: 18, m: 0 };
  return undefined;
}

export function extractDue(s: string, now: Date): Date | undefined {
  const t = s.toLowerCase();
  const time = extractTime(t);
  const d = new Date(now);
  let found = false;

  const inM = t.match(/\bin\s+(\d+|an?|one|two)\s*(minutes?|mins?|hours?|hrs?|days?|weeks?)\b/);
  if (inM) {
    const words: Record<string, number> = { a: 1, an: 1, one: 1, two: 2 };
    const n = words[inM[1] ?? ""] ?? parseInt(inM[1] ?? "0", 10);
    const u = inM[2] ?? "";
    if (u.startsWith("min")) return new Date(now.getTime() + n * 60000);
    if (u.startsWith("h")) return new Date(now.getTime() + n * 3600000);
    d.setDate(d.getDate() + n * (u.startsWith("w") ? 7 : 1));
    found = true;
  } else if (/\bday after tomorrow\b/.test(t)) {
    d.setDate(d.getDate() + 2);
    found = true;
  } else if (/\btomorrow\b|\bkal\b/.test(t)) {
    d.setDate(d.getDate() + 1);
    found = true;
  } else if (/\btoday\b|\btonight\b|\baaj\b/.test(t)) {
    found = true;
  } else if (/\bnext week\b/.test(t)) {
    d.setDate(d.getDate() + 7);
    found = true;
  } else {
    const wd = t.match(/\b(next|this|on|by|coming)?\s*(sunday|monday|tuesday|wednesday|thursday|friday|saturday)\b/);
    if (wd) {
      const target = WEEKDAYS.indexOf(wd[2] ?? "");
      let diff = (target - d.getDay() + 7) % 7;
      if (diff === 0) diff = 7;
      if (wd[1] === "next" && diff < 7 && d.getDay() !== 0 && target > d.getDay()) diff += 7;
      d.setDate(d.getDate() + diff);
      found = true;
    } else {
      const dm = t.match(/\b(?:on\s+)?(\d{1,2})(?:st|nd|rd|th)?\s+(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\b/);
      if (dm) {
        const months = ["jan","feb","mar","apr","may","jun","jul","aug","sep","oct","nov","dec"];
        d.setMonth(months.indexOf(dm[2] ?? ""), parseInt(dm[1] ?? "1", 10));
        if (d.getTime() < now.getTime() - 86400000) d.setFullYear(d.getFullYear() + 1);
        found = true;
      }
    }
  }
  if (!found && !time) return undefined;
  if (time) d.setHours(time.h, time.m, 0, 0);
  else d.setHours(9, 0, 0, 0);
  if (!found && time && d.getTime() < now.getTime()) d.setDate(d.getDate() + 1);
  return d;
}

const FIN = /\b(pay|paid|bill|rent|emi|loan|invest|sip|mutual fund|stock|salary|expense|spent|spend|bought|buy|credit card|insurance|premium|tax|budget|save|savings|refund|upi|bank|fees?|subscription)\b|₹|\brs\.?\s?\d/i;
const LEARN = /\b(learn(?:ed|t|ing)?|read|book|course|realiz|realis|insight|lesson|til|understood|studied|study|podcast|article|note to self|takeaway)\w*/i;
const WORK = /\b(meeting|client|deck|slides|project|manager|boss|team|deadline|email|mail|standup|review|ship|deploy|launch|sprint|ticket|jira|pr\b|office|presentation|report|interview|hire|okr|stakeholder)\w*/i;
const IDEA = /\b(idea|what if|maybe (?:we|i) (?:could|should)|could build|startup|brainstorm|concept|wouldn't it be)\b/i;

export function classifyBucket(s: string): Bucket {
  const score = (re: RegExp) => (s.match(new RegExp(re.source, "gi")) ?? []).length;
  const f = score(FIN), l = score(LEARN), w = score(WORK);
  if (f === 0 && l === 0 && w === 0) return IDEA.test(s) ? "work" : "learning";
  if (f >= l && f >= w) return "finance";
  if (w >= l) return "work";
  return "learning";
}

export function classifyType(s: string, bucket: Bucket, hasDue: boolean): ThoughtType {
  if (IDEA.test(s)) return "idea";
  if (/\b(remind|don't forget|dont forget|remember to)\b/i.test(s) || (bucket === "finance" && hasDue)) return "reminder";
  if (bucket === "learning" || LEARN.test(s)) return "learning";
  if (bucket === "work") return "todo";
  return hasDue ? "reminder" : "todo";
}

export function heuristicParse(input: string, now: Date = new Date()): ParsedThought[] {
  return splitThoughts(input).map((text) => {
    const amount = extractAmount(text);
    const dueDate = extractDue(text, now);
    let alertMinutes = extractAlertMinutes(text);
    const bucket = classifyBucket(text);
    const type = classifyType(text, bucket, !!dueDate);
    if (dueDate && alertMinutes === undefined && type === "reminder") alertMinutes = 30;
    const soon = dueDate ? dueDate.getTime() - now.getTime() < 48 * 3600000 : false;
    const high = /\b(urgent|asap|important|critical|must|overdue)\b/i.test(text) || (amount ?? 0) >= 10000 || (soon && type !== "idea");
    const t: ParsedThought = { text: text.charAt(0).toUpperCase() + text.slice(1), bucket, type, priority: high ? "high" : "normal" };
    if (dueDate) t.due = toLocalISO(dueDate);
    if (amount !== undefined) t.amount = amount;
    if (alertMinutes !== undefined) t.alertMinutes = alertMinutes;
    return t;
  });
}
