import { useState } from "react";
import { Check, Plus } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import type { Profile } from "@/lib/arhata/types";

const initials = (n: string) => n.split(/\s+/).map((w) => w[0] ?? "").join("").slice(0, 2).toUpperCase();

export function ProfileSwitcher({ profiles, active, onSwitch, onCreate }: {
  profiles: Profile[]; active: Profile; onSwitch: (id: string) => void; onCreate: (name: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger aria-label="Switch profile" className="bg-cosmic flex h-9 w-9 items-center justify-center rounded-full text-xs font-semibold text-primary-foreground">
          {initials(active.name)}
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          <DropdownMenuLabel>Profiles</DropdownMenuLabel>
          {profiles.map((p) => (
            <DropdownMenuItem key={p.id} onSelect={() => onSwitch(p.id)}>
              <span className="flex-1">{p.name}</span>
              {p.id === active.id && <Check className="h-4 w-4" />}
            </DropdownMenuItem>
          ))}
          <DropdownMenuSeparator />
          <DropdownMenuItem onSelect={() => { setName(`Tester ${profiles.length + 1}`); setOpen(true); }}>
            <Plus className="h-4 w-4" /> New Profile
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>New profile</DialogTitle></DialogHeader>
          <form onSubmit={(e) => { e.preventDefault(); onCreate(name); setOpen(false); }}>
            <input autoFocus aria-label="Profile name" value={name} onChange={(e) => setName(e.target.value)} className="glass w-full rounded-xl px-3 py-2.5 text-foreground focus:outline-hidden focus:ring-2 focus:ring-ring" />
            <p className="mt-2 text-xs text-muted-foreground">New profiles start with an empty vault.</p>
            <DialogFooter className="mt-4">
              <button type="submit" className="bg-cosmic rounded-full px-5 py-2 text-sm font-medium text-primary-foreground">Create</button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
