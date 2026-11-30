import { useId } from "react";

/** Ensō circle fused with voice-frequency bars that form an abstract "A". */
export function LogoMark({ className = "h-9 w-9" }: { className?: string }) {
  const id = useId();
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="var(--cosmic-blue)" />
          <stop offset="1" stopColor="var(--cosmic-ruby)" />
        </linearGradient>
      </defs>
      <path d="M45 13.5A21 21 0 1 0 52 30" fill="none" stroke={`url(#${id})`} strokeWidth="4.5" strokeLinecap="round" />
      <g stroke={`url(#${id})`} strokeWidth="3.2" strokeLinecap="round">
        <path d="M21 42v-4" /><path d="M26.5 42v-12" /><path d="M32 42V20" /><path d="M37.5 42v-12" /><path d="M43 42v-4" />
      </g>
      <path d="M23 35h18" stroke="var(--background)" strokeWidth="2.4" />
    </svg>
  );
}

export function Logo() {
  return (
    <div className="flex items-center gap-2.5">
      <LogoMark />
      <span className="text-[11px] font-semibold uppercase tracking-brand text-foreground">
        Arhata <span className="text-muted-foreground">·</span> OS
      </span>
    </div>
  );
}
