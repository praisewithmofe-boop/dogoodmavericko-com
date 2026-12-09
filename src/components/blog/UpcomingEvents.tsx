import { PageContainer } from "@/components/layout/PageContainer";
import { CtaButton } from "@/components/ui/CtaButton";
import { JsonLd } from "@/components/seo/JsonLd";
import { EventCountdown } from "@/components/blog/EventCountdown";
import { formatEventDate, getUpcomingEvents } from "@/lib/events";
import { eventLd } from "@/lib/structured-data";

// Upcoming events from content/events/*.mdx, shown at the top of the blog.
// Renders nothing when there is no upcoming event. `className` lets a page add
// its own vertical spacing (the blog page gets it from the sections around it).
export function UpcomingEvents({ className = "" }: { className?: string }) {
  const events = getUpcomingEvents();
  if (events.length === 0) return null;

  return (
    <section aria-label="Upcoming events" className={`bg-paper ${className}`}>
      <PageContainer>
        <div className="flex flex-col gap-6">
          {events.map((event) => (
            <article
              key={event.slug}
              className="grid grid-cols-1 items-center gap-8 border border-gold-dark/40 bg-ink p-8 text-bone md:grid-cols-[1fr_auto] md:gap-12 md:p-10"
            >
              <JsonLd data={eventLd(event)} />
              <div className="flex flex-col gap-3">
                <span className="text-meta font-semibold uppercase tracking-[0.04em] text-gold-light">
                  Upcoming Event
                </span>
                <h2 className="text-h2 font-semibold text-bone">{event.title}</h2>
                <p className="text-meta uppercase tracking-[0.04em] text-fog">
                  {formatEventDate(event.date)}
                  {event.location ? ` · ${event.location}` : ""}
                  {event.host ? ` · Hosted by ${event.host}` : ""}
                </p>
                {event.description ? (
                  <p className="max-w-prose text-body-lg text-fog">{event.description}</p>
                ) : null}
              </div>
              <div className="flex flex-col gap-4">
                {event.countdown ? <EventCountdown date={event.date} /> : null}
                <CtaButton
                  href={event.url}
                  variant="primary"
                  size="lg"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full"
                >
                  {event.ctaLabel} →
                </CtaButton>
              </div>
            </article>
          ))}
        </div>
      </PageContainer>
    </section>
  );
}
