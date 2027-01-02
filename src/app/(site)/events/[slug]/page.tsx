import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import ContentCoverImage from "@/components/shared/ContentCoverImage";
import { Heading1, Heading2 } from "@/components/shared/Heading";
import Button from "@/components/shared/Button";
import Paragraph, { SmallText } from "@/components/shared/Paragraph";
import PostShareButtons from "@/components/shared/PostShareButtons";
import {
  formatPublishedEventDate,
  getPublishedEventBySlug,
} from "@/lib/events/public";

type EventPageProps = PageProps<"/events/[slug]">;
type EventParamsProps = Pick<EventPageProps, "params">;

export async function generateMetadata({
  params,
}: EventParamsProps): Promise<Metadata> {
  const { slug } = await params;
  const event = await getPublishedEventBySlug(slug);

  if (!event) {
    return {
      title: "Event not found | Community Events",
      description: "This ESV event could not be found.",
    };
  }

  const description =
    event.excerpt?.trim() ||
    event.description.replace(/\s+/g, " ").trim().slice(0, 200) ||
    "Community events from Everyday Service Volunteers.";
  const image = event.cover_image_url || "/esv_logo_512x512.png";
  const pageUrl = new URL(
    `/events/${encodeURIComponent(event.slug)}`,
    process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  ).toString();

  return {
    title: event.title,
    description,
    alternates: { canonical: pageUrl },
    openGraph: {
      title: event.title,
      description,
      type: "article",
      url: pageUrl,
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title: event.title,
      description,
      images: [image],
    },
  };
}

export default function PublicEventPage({ params }: EventParamsProps) {
  return (
    <Suspense fallback={<EventPageFallback />}>
      <PublishedEventPage params={params} />
    </Suspense>
  );
}

function EventPageFallback() {
  return (
    <article className="min-h-[60vh] bg-white">
      <div className="mx-auto max-w-4xl px-4 py-16 text-center sm:px-6 lg:px-8">
        <p className="font-sans text-[#1F2937]/70" role="status">
          Loading event...
        </p>
      </div>
    </article>
  );
}

async function PublishedEventPage({ params }: EventParamsProps) {
  const { slug } = await params;
  const event = await getPublishedEventBySlug(slug);

  if (!event) {
    notFound();
  }

  const paragraphs = event.description
    .split(/\r?\n\s*\r?\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);
  const pageUrl = new URL(
    `/events/${encodeURIComponent(event.slug)}`,
    process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  ).toString();

  return (
    <article className="bg-white">
      <header className="bg-[#F9FAFB]">
        <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 md:py-16 lg:px-8">
          <Link
            href="/events"
            className="font-sans text-sm font-semibold text-[#2F4A2A] hover:text-[#E85D75]"
          >
            ← Back to Events
          </Link>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            {event.category ? (
              <span className="rounded-full bg-[#FFD93D] px-3 py-1.5 font-sans text-xs font-semibold text-[#2F4A2A]">
                {event.category}
              </span>
            ) : null}
            <time
              dateTime={event.event_date}
              className="font-sans text-sm text-[#1F2937]/70"
            >
              {formatPublishedEventDate(event)}
            </time>
            <span className="font-sans text-sm text-[#1F2937]/70">
              {event.location}
            </span>
          </div>
          <Heading1 className="mt-5 max-w-4xl">{event.title}</Heading1>
        </div>
      </header>

      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 md:py-12 lg:px-8">
        <div className="overflow-hidden rounded-3xl">
          <ContentCoverImage
            src={event.cover_image_url}
            alt={event.title}
            sizes="(max-width: 1024px) 100vw, 960px"
            fallbackLabel="ESV Events"
          />
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_240px]">
          <div>
            <Heading2>About this event</Heading2>
            <div className="mt-5 space-y-5 font-sans text-base leading-8 text-[#1F2937]/85 sm:text-lg">
              {paragraphs.map((paragraph, index) => (
                <p
                  key={`${index}-${paragraph.slice(0, 24)}`}
                  className="whitespace-pre-line"
                >
                  {paragraph}
                </p>
              ))}
            </div>

            <PostShareButtons
              title={event.title}
              url={pageUrl}
              className="mt-8"
            />
          </div>

          <aside className="h-fit rounded-3xl bg-army-green p-6">
            <Heading2 className="text-white">Join the impact</Heading2>
            <Paragraph className="mt-3 text-white/75">
              Help make this community activity possible.
            </Paragraph>
            <div className="mt-5 flex flex-col gap-3">
              <Button
                href="/donate"
                variant="donate"
                size="md"
                className="w-full"
              >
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

        <SmallText className="mt-8 font-semibold text-army-green">
          {formatPublishedEventDate(event)} · {event.location}
        </SmallText>
        <Button href="/events" variant="outline" size="md" className="mt-5">
          Back to Events
        </Button>
      </div>
    </article>
  );
}
