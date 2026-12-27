import "server-only";

import { cache } from "react";
import { createClient } from "@/lib/supabase/server";

export type PublishedEventCard = {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  cover_image_url: string | null;
  category: string | null;
  location: string;
  event_date: string;
  end_date: string | null;
};

export type PublishedEvent = PublishedEventCard & {
  description: string;
};

const publishedEventColumns =
  "id, title, slug, excerpt, cover_image_url, category, location, event_date, end_date";

export async function getPublishedEvents(): Promise<PublishedEventCard[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("events")
    .select(publishedEventColumns)
    .eq("status", "published")
    .order("event_date", { ascending: true })
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Unable to load published events", error);
    throw new Error("Unable to load published events.", { cause: error });
  }

  if (data === null) {
    throw new Error("The published events query returned no data.");
  }

  return data.map((event) => ({
    id: event.id,
    title: event.title,
    slug: event.slug,
    excerpt: event.excerpt,
    cover_image_url: event.cover_image_url,
    category: event.category,
    location: event.location,
    event_date: event.event_date,
    end_date: event.end_date,
  }));
}

export const getPublishedEventBySlug = cache(
  async (slug: string): Promise<PublishedEvent | null> => {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("events")
      .select(`${publishedEventColumns}, description`)
      .eq("slug", slug)
      .eq("status", "published")
      .maybeSingle();

    if (error) {
      console.error("Unable to load published event by slug", error);
      throw new Error("Unable to load this event.", { cause: error });
    }

    if (!data) {
      return null;
    }

    return {
      id: data.id,
      title: data.title,
      slug: data.slug,
      excerpt: data.excerpt,
      cover_image_url: data.cover_image_url,
      category: data.category,
      location: data.location,
      event_date: data.event_date,
      end_date: data.end_date,
      description: data.description,
    };
  },
);

function formatEventDate(value: string) {
  const date = new Date(value.length === 10 ? `${value}T00:00:00.000Z` : value);

  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

export function formatPublishedEventDate(event: PublishedEventCard) {
  const start = formatEventDate(event.event_date);

  return event.end_date
    ? `${start} – ${formatEventDate(event.end_date)}`
    : start;
}
