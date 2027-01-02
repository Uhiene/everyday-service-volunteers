import Link from "next/link";
import { Suspense } from "react";
import type { Metadata } from "next";
import BlogCoverImage from "@/components/blog/BlogCoverImage";
import CardSkeletonGrid from "@/components/shared/CardSkeletonGrid";
import {
  formatPublishedBlogDate,
  getPublishedBlogs,
} from "@/lib/blogs/public";
import { createSitePageMetadata } from "@/lib/site-metadata";

export const metadata: Metadata = createSitePageMetadata(
  "ESV Blog | Stories from Everyday Service Volunteers",
  "Read stories about ESV's outreach, volunteer work, and community programmes.",
);

export default function BlogIndexPage() {
  return (
    <section className="bg-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 md:py-16 lg:px-8">
        <header className="mx-auto mb-10 max-w-2xl text-center md:mb-14">
          <span className="inline-flex rounded-full bg-[#FFD93D] px-4 py-2 font-sans text-sm font-semibold text-[#2F4A2A]">
            ESV stories
          </span>
          <h1 className="mt-5 font-heading text-4xl font-bold text-[#2F4A2A] sm:text-5xl">
            Our Blog
          </h1>
          <p className="mt-4 font-sans text-lg text-[#1F2937]/75">
            Stories from the field
          </p>
        </header>

        <Suspense fallback={<BlogListFallback />}>
          <PublishedBlogCards />
        </Suspense>
      </div>
    </section>
  );
}

function BlogListFallback() {
  return (
    <CardSkeletonGrid
      kind="blog"
      count={3}
      className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
    />
  );
}

async function PublishedBlogCards() {
  const blogs = await getPublishedBlogs();

  if (blogs.length === 0) {
    return (
      <p className="rounded-3xl border border-[#E5E7EB] bg-[#F9FAFB] px-6 py-12 text-center font-sans text-[#1F2937]/75">
        No stories yet. Check back soon.
      </p>
    );
  }

  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {blogs.map((blog) => (
        <article
          key={blog.id}
          className="overflow-hidden rounded-3xl border border-[#E5E7EB] bg-white shadow-sm transition-shadow hover:shadow-md"
        >
          <Link
            href={`/blog/${encodeURIComponent(blog.slug)}`}
            aria-label={`Read ${blog.title}`}
          >
            <BlogCoverImage
              src={blog.cover_image_url}
              alt={blog.title}
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            />
          </Link>
          <div className="p-5 sm:p-6">
            <div className="flex flex-wrap items-center gap-2">
              {blog.category ? (
                <span className="rounded-full bg-[#E85D75]/10 px-3 py-1 font-sans text-xs font-semibold text-[#9F3147]">
                  {blog.category}
                </span>
              ) : null}
              <time
                dateTime={blog.published_at ?? blog.created_at}
                className="font-sans text-xs text-[#1F2937]/65"
              >
                {formatPublishedBlogDate(blog)}
              </time>
            </div>
            <h2 className="mt-4 font-heading text-xl font-bold leading-snug text-[#2F4A2A]">
              <Link
                href={`/blog/${encodeURIComponent(blog.slug)}`}
                className="hover:underline"
              >
                {blog.title}
              </Link>
            </h2>
            {blog.excerpt ? (
              <p className="mt-3 line-clamp-3 font-sans text-sm leading-6 text-[#1F2937]/75">
                {blog.excerpt}
              </p>
            ) : null}
            <Link
              href={`/blog/${encodeURIComponent(blog.slug)}`}
              className="mt-5 inline-flex items-center gap-2 font-sans text-sm font-bold text-[#2F4A2A] hover:text-[#E85D75]"
            >
              Read more
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </article>
      ))}
    </div>
  );
}
