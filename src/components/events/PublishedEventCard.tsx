import Link from "next/link";
import ContentCoverImage from "@/components/shared/ContentCoverImage";
import {
  formatPublishedEventDate,
  type PublishedEventCard,
} from "@/lib/events/public";

export default function PublishedEventCard({
  event,
}: {
  event: PublishedEventCard;
}) {
  const eventHref = `/events/${encodeURIComponent(event.slug)}`;

  return (
    <article className="overflow-hidden rounded-3xl border border-[#E5E7EB] bg-white shadow-sm transition-shadow hover:shadow-md">
      <Link href={eventHref} aria-label={`View ${event.title}`}>
        <ContentCoverImage
          src={event.cover_image_url}
          alt={event.title}
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          fallbackLabel="ESV Events"
        />
      </Link>
      <div className="p-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-2">
          {event.category ? (
            <span className="rounded-full bg-[#FFD93D] px-3 py-1 font-sans text-xs font-semibold text-[#2F4A2A]">
              {event.category}
            </span>
          ) : null}
          <time
            dateTime={event.event_date}
            className="font-sans text-xs text-[#1F2937]/65"
          >
            {formatPublishedEventDate(event)}
          </time>
        </div>
        <p className="mt-3 font-sans text-sm font-semibold text-[#1F2937]/70">
          {event.location}
        </p>
        <h2 className="mt-3 font-heading text-xl font-bold leading-snug text-[#2F4A2A]">
          <Link href={eventHref} className="hover:underline">
            {event.title}
          </Link>
        </h2>
        {event.excerpt ? (
          <p className="mt-3 line-clamp-3 font-sans text-sm leading-6 text-[#1F2937]/75">
            {event.excerpt}
          </p>
        ) : null}
        <Link
          href={eventHref}
          className="mt-5 inline-flex items-center gap-2 font-sans text-sm font-bold text-[#2F4A2A] hover:text-[#E85D75]"
        >
          View Event
          <span aria-hidden="true">→</span>
        </Link>
      </div>
    </article>
  );
}
