import Image from "next/image";
import { notFound } from "next/navigation";
import events from "@/data/events";
import Button from "@/components/shared/Button";
import { Heading1, Heading2 } from "@/components/shared/Heading";
import Paragraph, { SmallText } from "@/components/shared/Paragraph";
import ShareButton from "@/components/shared/ShareButton";

export function generateStaticParams() {
  return events.map((event) => ({ slug: event.slug }));
}

export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const event = events.find((item) => item.slug === slug);

  if (!event) notFound();

  return (
    <article className="bg-white">
      <section className="relative overflow-hidden bg-peach/20">
        <div className="absolute right-0 top-0 h-36 w-36 rounded-bl-full bg-yellow/70" aria-hidden="true" />
        <div className="relative mx-auto max-w-5xl px-4 py-14 sm:px-6 md:py-20 lg:px-8">
          <span className="inline-flex rounded-full bg-yellow px-4 py-2 font-sans text-sm font-semibold text-army-green">
            {event.category}
          </span>
          <Heading1 className="mt-5 max-w-4xl">{event.title}</Heading1>
          <SmallText className="mt-5 font-semibold text-army-green">
            {event.date} • {event.location}
          </SmallText>
        </div>
      </section>

      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 md:py-14 lg:px-8">
        <div className="relative aspect-video overflow-hidden rounded-3xl bg-peach/15">
          <Image
            src={event.image}
            alt={event.title}
            fill
            sizes="(max-width: 1024px) 100vw, 960px"
            className="object-contain p-10"
            priority
          />
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_240px]">
          <div>
            <Heading2>About this event</Heading2>
            <Paragraph className="mt-5 text-lg leading-8">
              {event.description}
            </Paragraph>
            <Paragraph className="mt-5 leading-8">
              {event.content}
            </Paragraph>

            <ShareButton
              title={event.title}
              url={`/events/${event.slug}`}
              className="mt-8"
            />
          </div>

          <aside className="h-fit rounded-3xl bg-army-green p-6">
            <Heading2 className="text-white">Join the impact</Heading2>
            <Paragraph className="mt-3 text-white/75">
              Help make this community activity possible.
            </Paragraph>
            <div className="mt-5 flex flex-col gap-3">
              <Button href="/donate" variant="donate" size="md" className="w-full">
                Donate
              </Button>
              <Button
                href="/volunteer"
                variant="outline"
                size="md"
                className="w-full border-white text-white hover:bg-white hover:text-army-green"
              >
                Volunteer
              </Button>
            </div>
          </aside>
        </div>

        <Button href="/events" variant="outline" size="md" className="mt-10">
          Back to Events
        </Button>
      </div>
    </article>
  );
}
