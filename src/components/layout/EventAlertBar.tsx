import { EventCountdownInline } from "@/components/blog/EventCountdown";
import { formatEventDateShort, getUpcomingEvents } from "@/lib/events";

// Slim "new event" announcement across the very top of every page, for the
// soonest upcoming event in content/events/. Renders nothing when there is none.
// One row on desktop; two compact lines on a phone (tag + title, then
// countdown + link).
export function EventAlertBar() {
  const [event] = getUpcomingEvents();
  if (!event) return null;

  return (
    <div role="region" aria-label="Event announcement" className="bg-ink text-bone">
      <div className="mx-auto flex w-full max-w-(--container-max) flex-wrap items-center justify-center gap-x-6 gap-y-1 px-4 py-2 text-center text-[11px] uppercase tracking-[0.03em] sm:text-meta sm:tracking-[0.04em] md:px-10 md:py-2.5">
        <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
          <span className="bg-gold px-2 py-0.5 font-semibold text-ink">
            New<span className="hidden sm:inline"> event</span>
          </span>
          <span className="font-semibold">{event.title}</span>
          <span className="hidden text-fog sm:inline">{formatEventDateShort(event.date)}</span>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
          {event.countdown ? <EventCountdownInline date={event.date} /> : null}
          <a
            href={event.url}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-gold-light underline underline-offset-4 transition-colors duration-200 hover:text-gold"
          >
            {event.ctaLabel} →
          </a>
        </div>
      </div>
    </div>
  );
}
