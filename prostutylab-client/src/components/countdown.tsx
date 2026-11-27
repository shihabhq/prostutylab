"use client";
import { useEffect, useState } from "react";
import { countdownParts, toBn } from "@/shared/format";
import { cn } from "@/lib/cn";

/** Live Bengali countdown. Renders a placeholder until mounted to avoid hydration mismatch. */
export function Countdown({ target, className, doneText = "শুরু হয়েছে", onDone }: { target: string; className?: string; doneText?: string; onDone?: () => void }) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    const t0 = setTimeout(() => setNow(Date.now()), 0);
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => { clearTimeout(t0); clearInterval(id); };
  }, []);
  const done = now !== null && countdownParts(target, now).done;
  useEffect(() => { if (done) onDone?.(); }, [done, onDone]);

  if (now === null) return <span className={className} aria-hidden>—</span>;
  const p = countdownParts(target, now);
  if (p.done) return <span className={cn("font-semibold", className)}>{doneText}</span>;
  const cells: [number, string][] = [[p.days, "দিন"], [p.hours, "ঘণ্টা"], [p.minutes, "মিনিট"], [p.seconds, "সেকেন্ড"]];
  return (
    <span className={cn("inline-flex items-stretch gap-1.5", className)} role="timer" aria-label="পরীক্ষা শুরু হতে বাকি সময়">
      {cells.map(([n, l]) => (
        <span key={l} className="flex min-w-12 flex-col items-center rounded-lg bg-accent-400/90 px-2 py-1 text-ink-900">
          <span className="font-heading text-lg font-bold leading-tight tabular-nums">{toBn(String(n).padStart(2, "0"))}</span>
          <span className="text-xs font-medium leading-tight">{l}</span>
        </span>
      ))}
    </span>
  );
}
