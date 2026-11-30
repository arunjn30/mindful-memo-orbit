import type { Note } from "./types";

const esc = (s: string) => s.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
const utc = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");

/** RFC 5545 line folding at 75 characters. */
function fold(line: string): string {
  const out: string[] = [];
  let rest = line;
  while (rest.length > 75) {
    out.push(rest.slice(0, 75));
    rest = " " + rest.slice(75);
  }
  out.push(rest);
  return out.join("\r\n");
}

export function buildICS(notes: Note[], now = new Date()): string {
  const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Arhata OS//Voice Reflection//EN", "CALSCALE:GREGORIAN", "METHOD:PUBLISH"];
  for (const n of notes) {
    if (!n.due || n.completedAt) continue;
    const start = new Date(n.due);
    if (Number.isNaN(start.getTime())) continue;
    const end = new Date(start.getTime() + 30 * 60000);
    const summary = (n.amount ? `₹${n.amount.toLocaleString("en-IN")} · ` : "") + n.text;
    lines.push(
      "BEGIN:VEVENT",
      `UID:${n.id}@arhata.os`,
      `DTSTAMP:${utc(now)}`,
      `DTSTART:${utc(start)}`,
      `DTEND:${utc(end)}`,
      `SUMMARY:${esc(summary)}`,
      `CATEGORIES:${n.bucket.toUpperCase()},${n.type.toUpperCase()}`,
      "BEGIN:VALARM",
      "ACTION:DISPLAY",
      `DESCRIPTION:${esc(n.text)}`,
      `TRIGGER:-PT${n.alertMinutes ?? 15}M`,
      "END:VALARM",
      "END:VEVENT",
    );
  }
  lines.push("END:VCALENDAR");
  return lines.map(fold).join("\r\n") + "\r\n";
}
