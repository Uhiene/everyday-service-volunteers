import { Suspense } from "react";
import { io } from "next/cache";
import AdminPageLoading from "@/components/admin/AdminPageLoading";
import { getCurrentAdminProfile } from "@/lib/admin/profile";
import { createClient } from "@/lib/supabase/server";
import BlogList from "./BlogList";
import type { AdminBlogListItem } from "./types";

export default function AdminBlogsPage() {
  return (
    <Suspense fallback={<AdminPageLoading />}>
      <AdminBlogsContent />
    </Suspense>
  );
}

async function AdminBlogsContent() {
  await io();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("blogs")
    .select("id, title, slug, category, status, published_at, created_at")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Unable to load admin blogs", error);
    throw new Error("Unable to load blogs.", { cause: error });
  }

  if (data === null) {
    throw new Error("The blogs query returned no data.");
  }

  const blogs: AdminBlogListItem[] = data.map((blog) => {
    if (blog.status !== "draft" && blog.status !== "published") {
      throw new Error(`Blog ${blog.id} has an unsupported status.`);
    }

    return {
      id: blog.id,
      title: blog.title,
      slug: blog.slug,
      category: blog.category,
      status: blog.status,
      published_at: blog.published_at,
      created_at: blog.created_at,
    };
  });
  const profile = await getCurrentAdminProfile();
  const canDelete =
    profile.status === "authorised" &&
    (profile.role === "admin" || profile.role === "editor");

  return <BlogList blogs={blogs} canDelete={canDelete} />;
}
