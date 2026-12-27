import "server-only";

import { createClient } from "@/lib/supabase/server";

export type PublishedProgramme = {
  id: string;
  title: string;
  tag: string | null;
  excerpt: string | null;
  cover_image_url: string | null;
};

export async function getPublishedProgrammes(): Promise<PublishedProgramme[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("programmes")
    .select("id, title, tag, excerpt, cover_image_url, sort_order, created_at")
    .eq("status", "published")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });

  if (error) {
    console.error("Unable to load published programmes", error);
    throw new Error("Unable to load published programmes.", { cause: error });
  }

  if (data === null) {
    throw new Error("The published programmes query returned no data.");
  }

  return data.map((programme) => ({
    id: programme.id,
    title: programme.title,
    tag: programme.tag,
    excerpt: programme.excerpt,
    cover_image_url: programme.cover_image_url,
  }));
}
