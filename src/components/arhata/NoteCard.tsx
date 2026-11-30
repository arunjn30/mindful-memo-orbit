import { Bell, CalendarClock, Check, IndianRupee, RotateCcw, Trash2 } from "lucide-react";
import { formatAlert, formatDue, formatINR } from "@/lib/arhata/dates";
import { bucketLabel, completionVerb, typeLabel, type Bucket, type Note } from "@/lib/arhata/types";
import { cn } from "@/lib/utils";

export const bucketStyles: Record<Bucket, { text: string; dot: string; glow: string; bar: string }> = {
  finance: { text: "text-finance", dot: "bg-finance", glow: "glow-finance", bar: "bg-finance" },
  learning: { text: "text-learning", dot: "bg-learning", glow: "glow-learning", bar: "bg-learning" },
  work: { text: "text-work", dot: "bg-linear-to-r from-work to-work-2", glow: "glow-work", bar: "bg-linear-to-r from-work to-work-2" },
};

export function NoteCard({ note, onToggle, onDelete }: { note: Note; onToggle: () => void; onDelete: () => void }) {
  const s = bucketStyles[note.bucket];
  const done = !!note.completedAt;
  const overdue = !done && note.due && new Date(note.due).getTime() < Date.now();
  return (
    <article className={cn("glass rounded-2xl p-4 transition", !done && s.glow, done && "opacity-55")}>
      <div className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-wider">
        <span className={cn("h-2 w-2 shrink-0 rounded-full", s.dot)} />
        <span className={s.text}>{bucketLabel(note.bucket)}</span>
        <span className="text-muted-foreground">· {typeLabel(note.type)}</span>
        {note.priority === "high" && !done && (
          <span className="ml-auto rounded-full bg-accent/20 px-2 py-0.5 text-accent">High</span>
        )}
      </div>
      <p className={cn("mt-2 text-[15px] leading-snug text-foreground", done && "line-through")}>{note.text}</p>
      {(note.due || note.amount !== undefined || note.alertMinutes !== undefined) && (
        <div className="mt-3 flex flex-wrap gap-1.5 text-xs">
          {note.due && (
            <span className={cn("glass-strong inline-flex items-center gap-1 rounded-full px-2.5 py-1", overdue ? "text-accent" : "text-secondary-foreground")}>
              <CalendarClock className="h-3.5 w-3.5" /> {overdue ? "Overdue · " : ""}{formatDue(note.due)}
            </span>
          )}
          {note.amount !== undefined && (
            <span className="glass-strong inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-finance">
              <IndianRupee className="h-3.5 w-3.5" /> {formatINR(note.amount).slice(1)}
            </span>
          )}
          {note.alertMinutes !== undefined && (
            <span className="glass-strong inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-secondary-foreground">
              <Bell className="h-3.5 w-3.5" /> {formatAlert(note.alertMinutes)}
            </span>
          )}
        </div>
      )}
      <div className="mt-3 flex items-center gap-2">
        <button onClick={onToggle} className={cn("inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-medium transition", done ? "glass-strong text-muted-foreground" : "bg-cosmic text-primary-foreground")}>
          {done ? <><RotateCcw className="h-3.5 w-3.5" /> Undo</> : <><Check className="h-3.5 w-3.5" /> {completionVerb(note)}</>}
        </button>
        <button onClick={onDelete} aria-label="Delete card" className="ml-auto rounded-full p-2 text-muted-foreground transition hover:text-accent">
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
    </article>
  );
}
