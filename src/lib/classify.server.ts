import { generateResponse, GatewayError } from "@lovable.dev/ai-gateway";
import type { ParsedThought } from "./arhata/types";

export type ClassifyResult =
  | { ok: true; items: ParsedThought[] }
  | { ok: false; reason: "no-key" | "failed" };

const schema = {
  type: "object",
  additionalProperties: false,
  required: ["items"],
  properties: {
    items: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["text", "bucket", "type", "due", "amount", "alertMinutes", "priority"],
        properties: {
          text: { type: "string", description: "One discrete thought, cleaned up, in the user's language" },
          bucket: { type: "string", enum: ["finance", "learning", "work"] },
          type: { type: "string", enum: ["reminder", "learning", "idea", "todo"] },
          due: { type: ["string", "null"], description: "ISO 8601 with timezone offset, or null" },
          amount: { type: ["number", "null"], description: "Rupee amount as a number, or null" },
          alertMinutes: { type: ["integer", "null"], description: "Minutes before due to alert, or null" },
          priority: { type: "string", enum: ["high", "normal"] },
        },
      },
    },
  },
} as const;

interface RawItem {
  text: string; bucket: ParsedThought["bucket"]; type: ParsedThought["type"];
  due: string | null; amount: number | null; alertMinutes: number | null; priority: ParsedThought["priority"];
}

export async function aiClassifyText(text: string, now: string): Promise<ClassifyResult> {
  if (!process.env["LOVABLE_API_KEY"]) return { ok: false, reason: "no-key" };
  try {
    const res = await generateResponse({
      model: "openai/gpt-6.1-sol",
      instructions:
        `You sort voice memos for a mindful life OS. The current local time is ${now} (use its timezone offset). ` +
        "Split the memo into discrete thoughts. For each: bucket finance (money, bills, investing), learning (insights, reading, lessons) or work (job, projects, ideas for work). " +
        "type: reminder (time-bound personal task or payment), learning, idea, or todo (work task). Resolve relative dates to absolute ISO with offset; default 09:00 when only a day is given. " +
        "amount in rupees as a number (12k = 12000). alertMinutes from phrases like 'alert me 2 hours before', else 30 for reminders with a due time, else null. " +
        "priority high for urgent words, overdue risk, amounts >= 10000 or due within 48h. Input may be English, Hindi or Kannada; keep text in the original language.",
      input: [{ role: "user", content: text }],
      text: { format: { type: "json_schema", name: "thoughts", schema, strict: true } },
    });
    let out = "";
    for (const item of res.output ?? []) {
      if (item.type !== "message") continue;
      for (const c of item.content) if (c.type === "output_text") out += c.text;
    }
    const parsed = JSON.parse(out) as { items: RawItem[] };
    const items: ParsedThought[] = parsed.items.map((r) => {
      const t: ParsedThought = { text: r.text, bucket: r.bucket, type: r.type, priority: r.priority };
      if (r.due && !Number.isNaN(new Date(r.due).getTime())) t.due = r.due;
      if (typeof r.amount === "number") t.amount = r.amount;
      if (typeof r.alertMinutes === "number") t.alertMinutes = r.alertMinutes;
      return t;
    });
    return { ok: true, items };
  } catch (e) {
    console.error("aiClassify failed", e instanceof GatewayError ? { code: e.code, status: e.httpStatus, ids: e.ids } : e);
    return { ok: false, reason: "failed" };
  }
}
