import Link from "next/link";
import { Suspense } from "react";
import { io } from "next/cache";
import { notFound, redirect } from "next/navigation";
import AdminPageLoading from "@/components/admin/AdminPageLoading";
import { getCurrentAdminProfile } from "@/lib/admin/profile";
import { createClient } from "@/lib/supabase/server";
import BlogForm from "../../BlogForm";
import { updateBlog } from "../../actions";
import type { AdminBlog } from "../../types";

export default function EditAdminBlogPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<AdminPageLoading />}>
      <EditAdminBlogContent params={params} />
    </Suspense>
  );
}

async function EditAdminBlogContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await io();
  const { id } = await params;
  const profile = await getCurrentAdminProfile();

  if (profile.status === "unauthenticated") {
    redirect("/admin/login");
  }

  if (profile.status === "profile-error") {
    redirect("/admin?access=profile-error");
  }

  if (profile.status === "no-profile") {
    redirect("/admin");
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("blogs")
    .select(
      "id, title, slug, excerpt, content, cover_image_url, category, status, published_at, created_at",
    )
    .eq("id", id)
    .maybeSingle();

  if (error) {
    console.error("Unable to load admin blog for editing", error);
    throw new Error("Unable to load blog for editing.", { cause: error });
  }

  if (!data) {
    notFound();
  }

  if (data.status !== "draft" && data.status !== "published") {
    throw new Error(`Blog ${data.id} has an unsupported status.`);
  }

  const blog: AdminBlog = {
    id: data.id,
    title: data.title,
    slug: data.slug,
    excerpt: data.excerpt,
    content: data.content,
    cover_image_url: data.cover_image_url,
    category: data.category,
    status: data.status,
    published_at: data.published_at,
    created_at: data.created_at,
  };
  const canDelete =
    profile.status === "authorised" &&
    (profile.role === "admin" || profile.role === "editor");

  return (
    <section>
      <Link
        href="/admin/blogs"
        className="text-sm font-semibold text-[#2F4A2A] hover:underline"
      >
        Back to Blogs
      </Link>
      <p className="mb-2 mt-5 text-sm font-semibold uppercase tracking-wide text-[#1F2937]/70">
        Content
      </p>
      <h1 className="mb-6 text-3xl font-bold text-[#1F2937]">Edit Blog</h1>
      <BlogForm
        blog={blog}
        action={updateBlog.bind(null, id)}
        userId={profile.userId}
        canDelete={canDelete}
      />
    </section>
  );
}
