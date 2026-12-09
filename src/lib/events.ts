import fs from "fs";
import path from "path";
import matter from "gray-matter";
import { slugFromFilename } from "@/lib/slug";
import type { SiteEvent } from "@/types/content";

const EVENTS_DIR = path.join(process.cwd(), "content", "events");

// YAML turns an unquoted date (2027-01-14) into a Date object; accept both.
function toIsoDate(value: unknown): string | undefined {
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}/.test(value)) return value.slice(0, 10);
  return undefined;
}

function readEventFile(filename: string): SiteEvent | undefined {
  const { data } = matter(fs.readFileSync(path.join(EVENTS_DIR, filename), "utf8"));
  const date = toIsoDate(data.date);

  // A malformed file is skipped (with a build-time warning) rather than breaking the build.
  if (!data.title || !date || !data.url) {
    console.warn(`[events] skipping ${filename}: needs title, date (YYYY-MM-DD), and url`);
    return undefined;
  }

  return {
    slug: slugFromFilename(filename),
    title: data.title,
    date,
    endDate: toIsoDate(data.endDate),
    location: data.location ?? "Online",
    host: data.host,
    description: data.description ?? "",
    url: data.url,
    ctaLabel: data.ctaLabel ?? "Learn more",
    countdown: data.countdown !== false,
    draft: Boolean(data.draft),
  };
}

// Events that haven't finished yet, soonest first. Because the site is static,
// "today" is the day of the last build; the next deploy after an event's date
// drops it from the page.
export function getUpcomingEvents(now: Date = new Date()): SiteEvent[] {
  if (!fs.existsSync(EVENTS_DIR)) return [];
  const today = now.toISOString().slice(0, 10);

  return fs
    .readdirSync(EVENTS_DIR)
    .filter((name) => name.endsWith(".mdx") || name.endsWith(".md"))
    .map(readEventFile)
    .filter((event): event is SiteEvent => Boolean(event) && !event!.draft)
    .filter((event) => (event.endDate ?? event.date) >= today)
    .sort((a, b) => (a.date < b.date ? -1 : 1));
}

// "2027-01-14" -> "Thursday, January 14, 2027" (UTC so the day never shifts).
export function formatEventDate(iso: string): string {
  return new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${iso}T00:00:00Z`));
}

// "2027-01-14" -> "Jan 14, 2027" (UTC so the day never shifts).
export function formatEventDateShort(iso: string): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${iso}T00:00:00Z`));
}
