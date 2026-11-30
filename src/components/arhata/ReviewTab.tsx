import { useEffect, useMemo, useState } from "react";
import { AlertTriangle, Pause, Volume2 } from "lucide-react";
import { bucketStats, buildBriefing, lackingBucket, overdue, type Period } from "@/lib/arhata/review";
import { bucketLabel, type Note } from "@/lib/arhata/types";
import { cn } from "@/lib/utils";
import { bucketStyles } from "./NoteCard";

export function ReviewTab({ name, title, notes }: { name: string; title: string; notes: Note[] }) {
  const [period, setPeriod] = useState<Period>("week");
  const [speaking, setSpeaking] = useState(false);
  const now = useMemo(() => new Date(), []);
  const stats = useMemo(() => bucketStats(notes, period, now), [notes, period, now]);
  const late = useMemo(() => overdue(notes, now).filter((n) => n.priority === "high" || n.amount), [notes, now]);
  const lack = lackingBucket(stats);
  const done = stats.reduce((s, b) => s + b.done, 0);
  const pending = stats.reduce((s, b) => s + b.pending, 0);

  useEffect(() => () => window.speechSynthesis?.cancel(), []);

  const listen = () => {
    const synth = window.speechSynthesis;
    if (!synth) return;
    if (speaking) { synth.cancel(); setSpeaking(false); return; }
    const u = new SpeechSynthesisUtterance(buildBriefing(name, notes, period, new Date()));
    u.lang = "en-IN"; u.rate = 0.98;
    u.onend = () => setSpeaking(false);
    u.onerror = () => setSpeaking(false);
    synth.cancel(); synth.speak(u); setSpeaking(true);
  };

  return (
    <section className="space-y-5">
      <h1 className="text-2xl font-medium text-foreground sm:text-3xl">{title}</h1>
      <div className="glass inline-flex rounded-full p-1">
        {(["day", "week"] as const).map((p) => (
          <button key={p} onClick={() => setPeriod(p)} className={cn("rounded-full px-4 py-1.5 text-sm transition", period === p ? "bg-cosmic text-primary-foreground" : "text-muted-foreground")}>
            {p === "day" ? "Daily" : "Weekly"}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="glass rounded-2xl p-4"><p className="text-xs text-muted-foreground">Completed</p><p className="font-display text-3xl text-foreground">{done}</p></div>
        <div className="glass rounded-2xl p-4"><p className="text-xs text-muted-foreground">Pending</p><p className="font-display text-3xl text-foreground">{pending}</p></div>
      </div>

      <div className="glass space-y-4 rounded-2xl p-4">
        <h2 className="text-lg text-foreground">Balance scorecard</h2>
        {stats.map((s) => {
          const st = bucketStyles[s.bucket];
          const pct = s.total ? Math.round((s.done / s.total) * 100) : 0;
          return (
            <div key={s.bucket}>
              <div className="flex justify-between text-sm"><span className={st.text}>{bucketLabel(s.bucket)}</span><span className="text-muted-foreground">{s.done}/{s.total} · {pct}%</span></div>
              <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-glass-strong">
                <div className={cn("h-full rounded-full transition-all", st.bar, st.glow)} style={{ width: `${Math.max(pct, s.total ? 4 : 0)}%` }} />
              </div>
            </div>
          );
        })}
      </div>

      <div className="glass rounded-2xl p-4">
        <h2 className="flex items-center gap-2 text-lg text-foreground"><AlertTriangle className="h-4 w-4 text-accent" /> Where you're lacking</h2>
        {lack && <p className="mt-2 text-sm text-secondary-foreground"><span className={bucketStyles[lack.bucket].text}>{bucketLabel(lack.bucket)}</span> has the least progress this {period === "day" ? "day" : "week"} ({lack.done} done of {lack.total}).</p>}
        {late.length > 0 ? (
          <ul className="mt-3 space-y-1.5 text-sm">
            {late.slice(0, 4).map((n) => <li key={n.id} className="text-accent">• Overdue: {n.text}</li>)}
          </ul>
        ) : <p className="mt-2 text-sm text-muted-foreground">No overdue high-priority payments or tasks.</p>}
      </div>

      <button onClick={listen} className="bg-cosmic flex w-full items-center justify-center gap-2 rounded-full py-3 font-medium text-primary-foreground">
        {speaking ? <><Pause className="h-4 w-4" /> Stop briefing</> : <><Volume2 className="h-4 w-4" /> Listen to briefing</>}
      </button>
    </section>
  );
}
