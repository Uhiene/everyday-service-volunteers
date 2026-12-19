import events from "@/data/events";
import EventCard from "../shared/EventCard";
import { Heading2 } from "../shared/Heading";

export default function LatestEvents() {
  return (
    <section className="bg-white">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 md:py-20 lg:px-8">
        <Heading2>Latest Events</Heading2>

        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {events.slice(0, 3).map((event) => (
            <EventCard key={event.slug} event={event} />
          ))}
        </div>
      </div>
    </section>
  );
}
