import { useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Cpu, Loader2, Mic, Sparkles, Square } from "lucide-react";
import { aiClassify } from "@/lib/classify.functions";
import { heuristicParse } from "@/lib/arhata/heuristics";
import { toLocalISO } from "@/lib/arhata/dates";
import { bucketLabel, type Bucket, type Note, type ParsedThought } from "@/lib/arhata/types";
import { cn } from "@/lib/utils";

const LANGS = [
  { code: "en-IN", label: "English" },
  { code: "hi-IN", label: "हिन्दी" },
  { code: "kn-IN", label: "ಕನ್ನಡ" },
];

interface RecognitionLike {
  lang: string; continuous: boolean; interimResults: boolean;
  onresult: ((e: { resultIndex: number; results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null;
  onend: (() => void) | null; onerror: (() => void) | null;
  start: () => void; stop: () => void; abort: () => void;
}

function getRecognition(): RecognitionLike | null {
  const w = window as unknown as Record<string, (new () => RecognitionLike) | undefined>;
  const Ctor = w["SpeechRecognition"] ?? w["webkitSpeechRecognition"];
  return Ctor ? new Ctor() : null;
}

type Summary = { count: number; byBucket: Record<Bucket, number>; mode: "ai" | "device"; note?: string };

export function CaptureTab({ greeting, pill, onAdd, onOpenVault }: {
  greeting: string; pill: string; onAdd: (notes: Note[]) => void; onOpenVault: () => void;
}) {
  const [text, setText] = useState("");
  const [lang, setLang] = useState("en-IN");
  const [listening, setListening] = useState(false);
  const [supported, setSupported] = useState(true);
  const [aiOn, setAiOn] = useState(true);
  const [busy, setBusy] = useState(false);
  const [summary, setSummary] = useState<Summary | null>(null);
  const recRef = useRef<RecognitionLike | null>(null);
  const baseRef = useRef("");
  const classify = useServerFn(aiClassify);

  useEffect(() => {
    setSupported(getRecognition() !== null);
    return () => recRef.current?.abort();
  }, []);

  const toggleMic = () => {
    if (listening) { recRef.current?.stop(); return; }
    const rec = getRecognition();
    if (!rec) { setSupported(false); return; }
    rec.lang = lang; rec.continuous = true; rec.interimResults = true;
    baseRef.current = text ? text.trimEnd() + " " : "";
    rec.onresult = (e) => {
      let finalText = "", interim = "";
      for (let i = 0; i < e.results.length; i++) {
        const r = e.results[i];
        if (!r) continue;
        const t = r[0]?.transcript ?? "";
        if (r.isFinal) finalText += t + " "; else interim += t;
      }
      setText(baseRef.current + finalText + interim);
    };
    rec.onend = () => setListening(false);
    rec.onerror = () => setListening(false);
    recRef.current = rec;
    rec.start();
    setListening(true);
    setSummary(null);
  };

  const organize = async () => {
    const input = text.trim();
    if (!input) return;
    recRef.current?.stop();
    setBusy(true);
    const now = new Date();
    let items: ParsedThought[] = [];
    let mode: "ai" | "device" = "device";
    let note: string | undefined;
    if (aiOn) {
      try {
        const res = await classify({ data: { text: input, now: toLocalISO(now) } });
        if (res.ok && res.items.length > 0) { items = res.items; mode = "ai"; }
        else note = !res.ok && res.reason === "no-key" ? "Key not set — on-device sorting used" : "AI unavailable — on-device sorting used";
      } catch {
        note = "Offline — on-device sorting used";
      }
    } else {
      note = "AI sorting off — on-device sorting used";
    }
    if (mode === "device") items = heuristicParse(input, now);
    const created = toLocalISO(now);
    const notes: Note[] = items.map((it, i) => ({ ...it, id: `${now.getTime().toString(36)}-${i}`, createdAt: created, source: mode }));
    const byBucket: Record<Bucket, number> = { finance: 0, learning: 0, work: 0 };
    notes.forEach((n) => { byBucket[n.bucket]++; });
    onAdd(notes);
    setSummary({ count: notes.length, byBucket, mode, ...(note ? { note } : {}) });
    setText("");
    setBusy(false);
  };

  return (
    <section className="space-y-5">
      <div>
        <h1 className="text-3xl leading-tight font-medium text-foreground sm:text-4xl">{greeting}</h1>
        <p className="glass mt-3 inline-flex rounded-full px-3 py-1.5 text-xs text-secondary-foreground">{pill}</p>
      </div>

      <div className="flex justify-center gap-2">
        {LANGS.map((l) => (
          <button key={l.code} onClick={() => setLang(l.code)} disabled={listening}
            className={cn("rounded-full px-3.5 py-1.5 text-sm transition", lang === l.code ? "bg-cosmic text-primary-foreground" : "glass text-muted-foreground")}>
            {l.label}
          </button>
        ))}
      </div>

      <div className="flex flex-col items-center gap-3 py-2">
        <button onClick={toggleMic} aria-label={listening ? "Stop recording" : "Start recording"}
          className={cn("bg-cosmic flex h-24 w-24 items-center justify-center rounded-full text-primary-foreground transition active:scale-95", listening && "animate-mic")}>
          {listening ? <Square className="h-8 w-8" fill="currentColor" /> : <Mic className="h-9 w-9" />}
        </button>
        <p className="text-sm text-muted-foreground">
          {!supported ? "Voice isn't supported in this browser — type below" : listening ? "Listening… tap to stop" : "Tap to talk"}
        </p>
      </div>

      <textarea value={text} onChange={(e) => setText(e.target.value)} rows={5}
        placeholder="Pay rent ₹12,000 by Friday, alert me 2 hours before. Learned that small SIPs compound. Finish the client deck tomorrow at 10am."
        className="glass w-full resize-none rounded-2xl p-4 text-[15px] text-foreground placeholder:text-muted-foreground/70 focus:outline-hidden focus:ring-2 focus:ring-ring" />

      <div className="flex items-center justify-between gap-3">
        <label className="flex items-center gap-2 text-sm text-secondary-foreground">
          <input type="checkbox" checked={aiOn} onChange={(e) => setAiOn(e.target.checked)} className="h-4 w-4 accent-primary" />
          AI Sorting
        </label>
        <button onClick={organize} disabled={busy || !text.trim()}
          className="bg-cosmic inline-flex items-center gap-2 rounded-full px-6 py-2.5 font-medium text-primary-foreground transition disabled:opacity-40">
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />} Organize
        </button>
      </div>

      {summary && (
        <div className="glass-strong rounded-2xl p-4">
          <p className="font-display text-lg text-foreground">Sorted into {summary.count} card{summary.count === 1 ? "" : "s"}</p>
          <p className="mt-1 text-sm text-muted-foreground">
            {(Object.keys(summary.byBucket) as Bucket[]).filter((b) => summary.byBucket[b] > 0).map((b) => `${summary.byBucket[b]} ${bucketLabel(b)}`).join(" · ")}
          </p>
          <div className="mt-3 flex items-center justify-between gap-2">
            <span className="glass inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs text-secondary-foreground">
              {summary.mode === "ai" ? <Sparkles className="h-3.5 w-3.5" /> : <Cpu className="h-3.5 w-3.5" />}
              {summary.mode === "ai" ? "Sorted by AI" : summary.note}
            </span>
            <button onClick={onOpenVault} className="text-sm font-medium text-accent">Open Vault →</button>
          </div>
        </div>
      )}
    </section>
  );
}
