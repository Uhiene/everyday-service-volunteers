import events from "@/data/events";
import EventCard from "@/components/shared/EventCard";
import { Heading1 } from "@/components/shared/Heading";
import Paragraph from "@/components/shared/Paragraph";

export default function Page() {
  return (
    <section className="bg-peach/10">
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 md:py-16">
        <div className="mb-8 text-center">
          <span className="inline-flex rounded-full bg-yellow px-4 py-2 font-sans text-sm font-semibold text-army-green">
            ESV Updates
          </span>
          <Heading1 className="mt-5">Community Events</Heading1>
          <Paragraph className="mx-auto mt-4 max-w-xl">
            Follow upcoming outreach activities, volunteer moments and community support projects.
          </Paragraph>
        </div>

        <div className="flex flex-col gap-8">
          {events.map((event) => (
            <EventCard
              key={event.id}
              event={event}
              showShare
              className="rounded-4xl border border-army-green/5 bg-white"
            />
          ))}
        </div>
      </div>
    </section>
  );
}
