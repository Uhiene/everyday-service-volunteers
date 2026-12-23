import Image from "next/image";
import type { HTMLAttributes } from "react";
import type { Event } from "@/data/events";
import Button from "./Button";
import { Heading3 } from "./Heading";
import Paragraph, { SmallText } from "./Paragraph";
import ShareButton from "./ShareButton";

interface EventCardProps extends HTMLAttributes<HTMLElement> {
  event: Event;
  showShare?: boolean;
}

const fallbackImage = "/esv_logo_512x512.png";

export default function EventCard({ event, showShare = false, className = "", ...props }: EventCardProps) {
  return (
    <article className={`overflow-hidden rounded-3xl bg-white shadow-sm ${className}`} {...props}>
      <div className="relative aspect-4/3 w-full">
        <Image
          src={event.image || fallbackImage}
          alt={event.title}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="object-cover"
        />
      </div>
      <div className="flex flex-col items-start gap-4 p-6">
        <SmallText className="font-semibold text-army-green">
          {event.date} • {event.location}
        </SmallText>
        <Heading3>{event.title}</Heading3>
        <Paragraph>{event.description}</Paragraph>
        <div className="flex w-full flex-col gap-3">
          <Button href={`/events/${event.slug}`} variant="secondary" size="sm" className="self-start">
            View Event
          </Button>
          {showShare ? (
            <ShareButton
              title={event.title}
              url={`/events/${event.slug}`}
              className="mt-1"
            />
          ) : null}
        </div>
      </div>
    </article>
  );
}
