import { useEffect, useState } from "react";
import { BarChart3, Mic, Vault } from "lucide-react";
import { contextPill } from "@/lib/arhata/review";
import type { Note, Profile } from "@/lib/arhata/types";
import { cn } from "@/lib/utils";
import { CaptureTab } from "./CaptureTab";
import { Logo } from "./Logo";
import { ProfileSwitcher } from "./ProfileSwitcher";
import { ReviewTab } from "./ReviewTab";
import { useNotes, useProfiles } from "./use-arhata";
import { VaultTab } from "./VaultTab";

type Tab = "capture" | "vault" | "review";

export function ArhataApp() {
  const { profiles, active, switchTo, create } = useProfiles();
  return (
    <div className="mx-auto min-h-dvh max-w-xl px-4 pb-28">
      <header className="sticky top-0 z-20 -mx-4 flex items-center justify-between px-4 py-3 backdrop-blur-xl">
        <Logo />
        {active && <ProfileSwitcher profiles={profiles} active={active} onSwitch={switchTo} onCreate={create} />}
      </header>
      {/* Keyed by profile: switching remounts, clearing drafts, recordings, filters and briefings. */}
      {active ? <Workspace key={active.id} profile={active} /> : <div className="glass mt-6 h-64 animate-pulse rounded-2xl" />}
    </div>
  );
}

function Workspace({ profile }: { profile: Profile }) {
  const { notes, update } = useNotes(profile.id);
  const [tab, setTab] = useState<Tab>("capture");
  const [now, setNow] = useState(() => new Date());
  useEffect(() => { const t = setInterval(() => setNow(new Date()), 60000); return () => clearInterval(t); }, []);

  const greeting = now.getHours() < 12 ? `Good morning, ${profile.name} · What's on your mind?` : `Good evening, ${profile.name} · Capture your reflections`;
  const activeCount = notes.filter((n) => !n.completedAt).length;

  const add = (n: Note[]) => update((prev) => [...n, ...prev]);
  const toggle = (id: string) => update((prev) => prev.map((n) => {
    if (n.id !== id) return n;
    if (n.completedAt) { const { completedAt: _c, ...rest } = n; return rest; }
    return { ...n, completedAt: new Date().toISOString() };
  }));
  const remove = (id: string) => update((prev) => prev.filter((n) => n.id !== id));

  const tabs = [
    { id: "capture" as const, label: "Capture", Icon: Mic },
    { id: "vault" as const, label: "Vault", Icon: Vault },
    { id: "review" as const, label: "Review", Icon: BarChart3 },
  ];

  return (
    <main className="pt-4">
      {tab === "capture" && <CaptureTab greeting={greeting} pill={contextPill(notes, now)} onAdd={add} onOpenVault={() => setTab("vault")} />}
      {tab === "vault" && <VaultTab title={`${profile.name}'s Vault (${activeCount} active cards)`} notes={notes} onToggle={toggle} onDelete={remove} />}
      {tab === "review" && <ReviewTab name={profile.name} title={`${profile.name}'s Weekly Balance & Focus`} notes={notes} />}

      <nav className="fixed inset-x-0 bottom-0 z-30 px-4 pb-[max(env(safe-area-inset-bottom),0.75rem)]">
        <div className="glass-strong mx-auto grid max-w-md grid-cols-3 rounded-full p-1.5">
          {tabs.map(({ id, label, Icon }) => (
            <button key={id} onClick={() => setTab(id)} aria-current={tab === id ? "page" : undefined}
              className={cn("flex flex-col items-center gap-0.5 rounded-full py-2 text-xs transition", tab === id ? "bg-cosmic text-primary-foreground" : "text-muted-foreground")}>
              <Icon className="h-5 w-5" /> {label}
            </button>
          ))}
        </div>
      </nav>
    </main>
  );
}
