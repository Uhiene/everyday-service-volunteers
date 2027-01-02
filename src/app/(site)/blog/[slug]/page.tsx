import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import BlogCoverImage from "@/components/blog/BlogCoverImage";
import PostShareButtons from "@/components/shared/PostShareButtons";
import {
  formatPublishedBlogDate,
  getPublishedBlogBySlug,
} from "@/lib/blogs/public";

type BlogPageProps = PageProps<"/blog/[slug]">;
type BlogParamsProps = Pick<BlogPageProps, "params">;

export async function generateMetadata({
  params,
}: BlogParamsProps): Promise<Metadata> {
  const { slug } = await params;
  const blog = await getPublishedBlogBySlug(slug);

  if (!blog) {
    return {
      title: "Story not found | Our Blog",
      description: "This ESV story could not be found.",
    };
  }

  const description =
    blog.excerpt?.trim() ||
    blog.content.replace(/\s+/g, " ").trim().slice(0, 200) ||
    "Stories from the field at Everyday Service Volunteers.";
  const image = blog.cover_image_url || "/esv_logo_512x512.png";
  const pageUrl = new URL(
    `/blog/${encodeURIComponent(blog.slug)}`,
    process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  ).toString();

  return {
    title: blog.title,
    description,
    alternates: { canonical: pageUrl },
    openGraph: {
      title: blog.title,
      description,
      type: "article",
      url: pageUrl,
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title: blog.title,
      description,
      images: [image],
    },
  };
}

export default function PublicBlogPostPage({ params }: BlogParamsProps) {
  return (
    <Suspense fallback={<BlogPostFallback />}>
      <PublishedBlogPost params={params} />
    </Suspense>
  );
}

function BlogPostFallback() {
  return (
    <article className="min-h-[60vh] bg-white">
      <div className="mx-auto max-w-4xl px-4 py-16 text-center sm:px-6 lg:px-8">
        <p className="font-sans text-[#1F2937]/70" role="status">
          Loading story...
        </p>
      </div>
    </article>
  );
}

async function PublishedBlogPost({ params }: BlogParamsProps) {
  const { slug } = await params;
  const blog = await getPublishedBlogBySlug(slug);

  if (!blog) {
    notFound();
  }

  const paragraphs = blog.content
    .split(/\r?\n\s*\r?\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);
  const pageUrl = new URL(
    `/blog/${encodeURIComponent(blog.slug)}`,
    process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  ).toString();

  return (
    <article className="bg-white">
      <header className="bg-[#F9FAFB]">
        <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 md:py-16 lg:px-8">
          <Link
            href="/blog"
            className="font-sans text-sm font-semibold text-[#2F4A2A] hover:text-[#E85D75]"
          >
            ← Back to Blog
          </Link>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            {blog.category ? (
              <span className="rounded-full bg-[#FFD93D] px-3 py-1.5 font-sans text-xs font-semibold text-[#2F4A2A]">
                {blog.category}
              </span>
            ) : null}
            <time
              dateTime={blog.published_at ?? blog.created_at}
              className="font-sans text-sm text-[#1F2937]/70"
            >
              {formatPublishedBlogDate(blog)}
            </time>
          </div>
          <h1 className="mt-5 max-w-4xl font-heading text-4xl font-bold leading-tight text-[#2F4A2A] sm:text-5xl">
            {blog.title}
          </h1>
        </div>
      </header>

      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 md:py-12 lg:px-8">
        <div className="overflow-hidden rounded-3xl">
          <BlogCoverImage
            src={blog.cover_image_url}
            alt={blog.title}
            sizes="(max-width: 1024px) 100vw, 960px"
          />
        </div>
        <div className="mx-auto mt-8 max-w-3xl">
          <div className="space-y-5 font-sans text-base leading-8 text-[#1F2937]/85 sm:text-lg">
            {paragraphs.map((paragraph, index) => (
              <p key={`${index}-${paragraph.slice(0, 24)}`} className="whitespace-pre-line">
                {paragraph}
              </p>
            ))}
          </div>
          <PostShareButtons
            title={blog.title}
            url={pageUrl}
            className="mt-8"
          />
          <Link
            href="/blog"
            className="mt-10 inline-flex rounded-xl bg-[#2F4A2A] px-5 py-3 font-sans text-sm font-semibold text-white transition-colors hover:bg-[#22371F]"
          >
            ← Back to Blog
          </Link>
        </div>
      </div>
    </article>
  );
}
