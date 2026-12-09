"use client";

import { useSyncExternalStore } from "react";

// Ticks once a second. The server snapshot is null, so the page is built (and
// first painted) with "--" placeholders and the live numbers appear right
// after the browser takes over — no server/browser mismatch.
function subscribe(onChange: () => void) {
  const id = window.setInterval(onChange, 1000);
  return () => window.clearInterval(id);
}
const getNow = (): number | null => Math.floor(Date.now() / 1000);
const getServerNow = (): number | null => null;

const pad = (n: number) => String(n).padStart(2, "0");

// Seconds left until midnight at the start of `date` (YYYY-MM-DD) in the
// visitor's own time zone — the same target the Impact & Income summit page
// uses. null until the browser has taken over.
function useSecondsLeft(date: string): number | null {
  const now = useSyncExternalStore(subscribe, getNow, getServerNow);
  const [year, month, day] = date.split("-").map(Number);
  const target = Math.floor(new Date(year, month - 1, day).getTime() / 1000);
  return now === null ? null : target - now;
}

function splitTime(remaining: number | null): string[] {
  if (remaining === null) return ["--", "--", "--", "--"];
  return [
    String(Math.floor(remaining / 86400)),
    pad(Math.floor((remaining % 86400) / 3600)),
    pad(Math.floor((remaining % 3600) / 60)),
    pad(remaining % 60),
  ];
}

// Four boxes (Days / Hrs / Min / Sec) for the event card.
export function EventCountdown({ date }: { date: string }) {
  const remaining = useSecondsLeft(date);

  if (remaining !== null && remaining <= 0) {
    return (
      <p className="border border-gold-dark/40 px-4 py-3 text-center text-meta font-semibold uppercase tracking-[0.04em] text-gold-light">
        Happening today
      </p>
    );
  }

  const parts = splitTime(remaining);
  const labels = ["Days", "Hrs", "Min", "Sec"];

  return (
    <div role="timer" aria-label="Time until the event" className="grid w-full grid-cols-4 gap-2">
      {parts.map((value, i) => (
        <div key={labels[i]} className="flex flex-col items-center border border-border-dark px-2 py-3">
          <span className="text-h3 font-semibold tabular-nums text-gold-light">{value}</span>
          <span className="text-meta uppercase tracking-[0.04em] text-fog">{labels[i]}</span>
        </div>
      ))}
    </div>
  );
}

// One-line "35d 03h 32m 24s" for the announcement bar.
export function EventCountdownInline({ date }: { date: string }) {
  const remaining = useSecondsLeft(date);

  if (remaining !== null && remaining <= 0) {
    return <span className="font-semibold text-gold-light">Happening today</span>;
  }

  const [d, h, m, s] = splitTime(remaining);
  return (
    <span role="timer" aria-label="Time until the event" className="font-semibold tabular-nums text-gold-light">
      {d}d {h}h {m}m {s}s
    </span>
  );
}
