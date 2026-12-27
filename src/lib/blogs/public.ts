import "server-only";

import { cache } from "react";
import { createClient } from "@/lib/supabase/server";

export type PublishedBlogCard = {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  cover_image_url: string | null;
  category: string | null;
  published_at: string | null;
  created_at: string;
};

export type PublishedBlog = PublishedBlogCard & {
  content: string;
};

const publishedBlogColumns =
  "id, title, slug, excerpt, cover_image_url, category, published_at, created_at";

export async function getPublishedBlogs(): Promise<PublishedBlogCard[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("blogs")
    .select(publishedBlogColumns)
    .eq("status", "published")
    .order("published_at", { ascending: false, nullsFirst: false })
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Unable to load published blogs", error);
    throw new Error("Unable to load published blogs.", { cause: error });
  }

  if (data === null) {
    throw new Error("The published blogs query returned no data.");
  }

  return data.map((blog) => ({
    id: blog.id,
    title: blog.title,
    slug: blog.slug,
    excerpt: blog.excerpt,
    cover_image_url: blog.cover_image_url,
    category: blog.category,
    published_at: blog.published_at,
    created_at: blog.created_at,
  }));
}

export const getPublishedBlogBySlug = cache(
  async (slug: string): Promise<PublishedBlog | null> => {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("blogs")
      .select(`${publishedBlogColumns}, content`)
      .eq("slug", slug)
      .eq("status", "published")
      .maybeSingle();

    if (error) {
      console.error("Unable to load published blog by slug", error);
      throw new Error("Unable to load this blog story.", { cause: error });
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
      published_at: data.published_at,
      created_at: data.created_at,
      content: data.content,
    };
  },
);

export function formatPublishedBlogDate(blog: PublishedBlogCard) {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(blog.published_at ?? blog.created_at));
}
