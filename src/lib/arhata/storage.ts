import { toLocalISO } from "./dates";
import type { Note, Profile } from "./types";

export const PROFILES_KEY = "arahata-profiles-v1";
export const ACTIVE_KEY = "arahata-active-profile-v1";
export const notesKey = (profileId: string) => `arahata-notes-v1:${profileId}`;
export const DEFAULT_PROFILE: Profile = { id: "tester-1", name: "Tester 1" };

export function loadProfiles(): Profile[] {
  try {
    const raw = localStorage.getItem(PROFILES_KEY);
    const list = raw ? (JSON.parse(raw) as Profile[]) : [];
    if (Array.isArray(list) && list.length > 0) return list;
  } catch { /* corrupt storage: reset */ }
  localStorage.setItem(PROFILES_KEY, JSON.stringify([DEFAULT_PROFILE]));
  return [DEFAULT_PROFILE];
}

export function saveProfiles(p: Profile[]) {
  localStorage.setItem(PROFILES_KEY, JSON.stringify(p));
}

/** Only the default profile is seeded, and only when it has never stored notes. */
export function loadNotes(profileId: string): Note[] {
  const raw = localStorage.getItem(notesKey(profileId));
  if (raw === null) {
    const initial = profileId === DEFAULT_PROFILE.id ? seedNotes(new Date()) : [];
    saveNotes(profileId, initial);
    return initial;
  }
  try {
    const parsed = JSON.parse(raw) as Note[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveNotes(profileId: string, notes: Note[]) {
  localStorage.setItem(notesKey(profileId), JSON.stringify(notes));
}

export function seedNotes(now: Date): Note[] {
  const at = (days: number, h: number, m = 0) => {
    const d = new Date(now);
    d.setDate(d.getDate() + days);
    d.setHours(h, m, 0, 0);
    return toLocalISO(d);
  };
  const created = toLocalISO(new Date(now.getTime() - 3600000));
  const base = { createdAt: created, source: "device" as const };
  return [
    { ...base, id: "seed-1", text: "Pay house rent ₹12,000 to the landlord by Friday", bucket: "finance", type: "reminder", due: at(2, 10), amount: 12000, alertMinutes: 120, priority: "high" },
    { ...base, id: "seed-2", text: "Credit card bill ₹4,850 due tomorrow at 6pm", bucket: "finance", type: "reminder", due: at(1, 18), amount: 4850, alertMinutes: 60, priority: "high" },
    { ...base, id: "seed-3", text: "Learned that compounding a ₹5,000 SIP for 15 years beats timing the market", bucket: "learning", type: "learning", priority: "normal" },
    { ...base, id: "seed-4", text: "Read: deep work needs 90-minute blocks with the phone in another room", bucket: "learning", type: "learning", priority: "normal" },
    { ...base, id: "seed-5", text: "Finish client pitch deck before Tuesday standup", bucket: "work", type: "todo", due: at(1, 9, 30), alertMinutes: 30, priority: "normal" },
    { ...base, id: "seed-6", text: "Idea: a weekly voice journal digest for the whole team", bucket: "work", type: "idea", priority: "normal" },
  ];
}
