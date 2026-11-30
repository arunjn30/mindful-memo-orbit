import { beforeEach, describe, expect, it } from "vitest";
import { extractAlertMinutes, extractAmount, extractDue, heuristicParse } from "@/lib/arhata/heuristics";
import { buildICS } from "@/lib/arhata/ics";
import { loadNotes, notesKey } from "@/lib/arhata/storage";
import { completionVerb } from "@/lib/arhata/types";

const now = new Date(2026, 10, 30, 10, 0); // Mon 30 Nov 2026, 10:00

describe("on-device rule engine", () => {
  it("reads rupee amounts in ₹, rs and rupees forms", () => {
    expect(extractAmount("pay ₹12,000 rent")).toBe(12000);
    expect(extractAmount("rs 450 for lunch")).toBe(450);
    expect(extractAmount("spent 300 rupees")).toBe(300);
  });
  it("resolves tomorrow at 6pm", () => {
    const d = extractDue("call bank tomorrow at 6pm", now);
    expect(d?.getDate()).toBe(1);
    expect(d?.getHours()).toBe(18);
  });
  it("resolves next Tuesday", () => {
    expect(extractDue("submit report next tuesday", now)?.getDay()).toBe(2);
  });
  it("reads alert lead times", () => {
    expect(extractAlertMinutes("alert me 2 hours before")).toBe(120);
    expect(extractAlertMinutes("remind me 15 minutes before")).toBe(15);
  });
  it("splits a run-on memo into bucketed cards", () => {
    const items = heuristicParse("Pay electricity bill ₹1,200 tomorrow. I learned that rest improves focus. Finish the client deck by Friday", now);
    expect(items.map((i) => i.bucket)).toEqual(["finance", "learning", "work"]);
    expect(items[0]?.type).toBe("reminder");
  });
});

describe("completion verbs", () => {
  it("uses Paid / Applied / Reviewed / Done", () => {
    expect(completionVerb({ bucket: "finance", type: "reminder" })).toBe("Paid");
    expect(completionVerb({ bucket: "learning", type: "learning" })).toBe("Applied");
    expect(completionVerb({ bucket: "work", type: "idea" })).toBe("Reviewed");
    expect(completionVerb({ bucket: "work", type: "todo" })).toBe("Done");
  });
});

describe("profiles", () => {
  beforeEach(() => localStorage.clear());
  it("seeds 6 notes for Tester 1 and none for new profiles", () => {
    expect(loadNotes("tester-1")).toHaveLength(6);
    expect(loadNotes("p-new")).toHaveLength(0);
    expect(localStorage.getItem(notesKey("p-new"))).toBe("[]");
  });
});

describe("calendar export", () => {
  it("adds a VALARM for scheduled reminders only", () => {
    const ics = buildICS([
      { id: "a", text: "Rent", bucket: "finance", type: "reminder", due: "2026-12-01T18:00:00+05:30", alertMinutes: 120, priority: "high", createdAt: "", source: "device" },
      { id: "b", text: "Idea", bucket: "work", type: "idea", priority: "normal", createdAt: "", source: "device" },
    ], now);
    expect(ics).toContain("TRIGGER:-PT120M");
    expect(ics.match(/BEGIN:VEVENT/g)).toHaveLength(1);
    expect(ics).toContain("DTSTART:20261201T123000Z");
  });
});
