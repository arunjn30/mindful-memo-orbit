import { useMemo, useState } from "react";
import { CalendarPlus, Search } from "lucide-react";
import { buildICS } from "@/lib/arhata/ics";
import { BUCKETS, TYPES, type Bucket, type Note, type ThoughtType } from "@/lib/arhata/types";
import { cn } from "@/lib/utils";
import { NoteCard } from "./NoteCard";

export function VaultTab({ title, notes, onToggle, onDelete }: {
  title: string; notes: Note[]; onToggle: (id: string) => void; onDelete: (id: string) => void;
}) {
  const [bucket, setBucket] = useState<Bucket | "all">("all");
  const [type, setType] = useState<ThoughtType | "all">("all");
  const [q, setQ] = useState("");

  const shown = useMemo(() => notes
    .filter((n) => (bucket === "all" || n.bucket === bucket) && (type === "all" || n.type === type) && n.text.toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => Number(!!a.completedAt) - Number(!!b.completedAt) || (a.due ?? "9").localeCompare(b.due ?? "9")), [notes, bucket, type, q]);

  const exportIcs = () => {
    const blob = new Blob([buildICS(notes)], { type: "text/calendar;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "arhata-reminders.ics";
    a.click();
    URL.revokeObjectURL(a.href);
  };
  const scheduled = notes.filter((n) => n.due && !n.completedAt).length;

  return (
    <section className="space-y-4">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-3">
        <h1 className="min-w-0 text-2xl font-medium text-foreground sm:text-3xl">{title}</h1>
        <button onClick={exportIcs} disabled={scheduled === 0} className="glass-strong inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-2 text-sm text-foreground disabled:opacity-40">
          <CalendarPlus className="h-4 w-4" /> Export .ics
        </button>
      </div>

      <label className="glass flex items-center gap-2 rounded-full px-4 py-2.5">
        <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search cards" className="w-full bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-hidden" />
      </label>

      <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
        {[{ id: "all" as const, label: "All" }, ...BUCKETS].map((b) => (
          <button key={b.id} onClick={() => setBucket(b.id)} className={cn("shrink-0 rounded-full px-3.5 py-1.5 text-sm transition", bucket === b.id ? "bg-cosmic text-primary-foreground" : "glass text-muted-foreground")}>
            {b.label}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-5 gap-1.5">
        {[{ id: "all" as const, label: "All" }, ...TYPES].map((t) => (
          <button key={t.id} onClick={() => setType(t.id)} className={cn("rounded-xl px-1 py-2 text-xs transition", type === t.id ? "glass-strong text-foreground" : "glass text-muted-foreground")}>
            {t.label}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {shown.length === 0 ? (
          <p className="glass rounded-2xl p-8 text-center text-sm text-muted-foreground">
            {notes.length === 0 ? "Your vault is empty. Capture a thought to begin." : "No cards match these filters."}
          </p>
        ) : shown.map((n) => <NoteCard key={n.id} note={n} onToggle={() => onToggle(n.id)} onDelete={() => onDelete(n.id)} />)}
      </div>
    </section>
  );
}
