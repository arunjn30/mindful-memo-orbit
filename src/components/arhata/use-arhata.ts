import { useCallback, useEffect, useState } from "react";
import { ACTIVE_KEY, DEFAULT_PROFILE, loadNotes, loadProfiles, saveNotes, saveProfiles } from "@/lib/arhata/storage";
import type { Note, Profile } from "@/lib/arhata/types";

export function useProfiles() {
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);

  useEffect(() => {
    const list = loadProfiles();
    setProfiles(list);
    const saved = localStorage.getItem(ACTIVE_KEY);
    setActiveId(list.some((p) => p.id === saved) ? saved : (list[0]?.id ?? DEFAULT_PROFILE.id));
  }, []);

  const switchTo = useCallback((id: string) => {
    if (typeof window !== "undefined") window.speechSynthesis?.cancel();
    localStorage.setItem(ACTIVE_KEY, id);
    setActiveId(id);
  }, []);

  const create = useCallback((name: string) => {
    const p: Profile = { id: `p-${Date.now().toString(36)}`, name: name.trim() || "New tester" };
    setProfiles((prev) => {
      const next = [...prev, p];
      saveProfiles(next);
      return next;
    });
    saveNotes(p.id, []);
    switchTo(p.id);
  }, [switchTo]);

  return { profiles, active: profiles.find((p) => p.id === activeId), switchTo, create };
}

export function useNotes(profileId: string) {
  const [notes, setNotes] = useState<Note[]>(() => loadNotes(profileId));
  const update = useCallback((fn: (prev: Note[]) => Note[]) => {
    setNotes((prev) => {
      const next = fn(prev);
      saveNotes(profileId, next);
      return next;
    });
  }, [profileId]);
  return { notes, update };
}
