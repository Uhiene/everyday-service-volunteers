import { Suspense } from "react";
import type { Metadata } from "next";
import PublishedEventCard from "@/components/events/PublishedEventCard";
import CardSkeletonGrid from "@/components/shared/CardSkeletonGrid";
import { getPublishedEvents } from "@/lib/events/public";
import { Heading1 } from "@/components/shared/Heading";
import Paragraph from "@/components/shared/Paragraph";
import { createSitePageMetadata } from "@/lib/site-metadata";

export const metadata: Metadata = createSitePageMetadata(
  "Community Events | Everyday Service Volunteers",
  "Discover ESV outreach activities, volunteer events, and community support initiatives.",
);

export default function EventsPage() {
  return (
    <section className="bg-peach/10">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 md:py-16 lg:px-8">
        <header className="mx-auto mb-10 max-w-2xl text-center md:mb-14">
          <span className="inline-flex rounded-full bg-yellow px-4 py-2 font-sans text-sm font-semibold text-army-green">
            ESV Updates
          </span>
          <Heading1 className="mt-5">Community Events</Heading1>
          <Paragraph className="mx-auto mt-4 max-w-xl">
            Follow upcoming outreach activities, volunteer moments and community
            support projects.
          </Paragraph>
        </header>

        <Suspense fallback={<EventsFallback />}>
          <PublishedEventCards />
        </Suspense>
      </div>
    </section>
  );
}

function EventsFallback() {
  return (
    <CardSkeletonGrid
      kind="event"
      count={3}
      className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
    />
  );
}

async function PublishedEventCards() {
  const events = await getPublishedEvents();

  if (events.length === 0) {
    return (
      <p className="rounded-3xl border border-[#E5E7EB] bg-white px-6 py-12 text-center font-sans text-[#1F2937]/75">
        No events yet. Check back soon.
      </p>
    );
  }

  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {events.map((event) => (
        <PublishedEventCard key={event.id} event={event} />
      ))}
    </div>
  );
}
