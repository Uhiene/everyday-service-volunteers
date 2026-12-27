"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { canAccessAdminPath } from "@/lib/admin/roles";
import { getCurrentAdminProfile } from "@/lib/admin/profile";
import { createClient } from "@/lib/supabase/server";
import { generateExcerpt, slugifyTitle } from "@/lib/content-text";
import type { BlogActionState, BlogStatus } from "./types";

type BlogValues = {
  title: string;
  content: string;
  coverImageUrl: string | null;
  category: string | null;
  status: BlogStatus;
};

type BlogValuesResult =
  | { ok: true; values: BlogValues }
  | { ok: false; error: string };

async function requireBlogAccess() {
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

  if (!canAccessAdminPath(profile.role, "/admin/blogs")) {
    redirect("/admin?access=denied");
  }

  return {
    supabase: await createClient(),
    userId: profile.userId,
    role: profile.role,
  };
}

function getStringField(formData: FormData, name: string) {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

function readBlogValues(formData: FormData): BlogValuesResult {
  const title = getStringField(formData, "title").trim();
  const content = getStringField(formData, "content");
  const coverImageUrl = getStringField(formData, "cover_image_url").trim();
  const rawStatus = getStringField(formData, "status");

  if (!title) {
    return { ok: false, error: "Enter a blog title." };
  }

  if (!content.trim()) {
    return { ok: false, error: "Enter the blog content." };
  }

  if (rawStatus !== "draft" && rawStatus !== "published") {
    return { ok: false, error: "Choose a valid blog status." };
  }

  if (coverImageUrl) {
    try {
      const url = new URL(coverImageUrl);

      if (url.protocol !== "http:" && url.protocol !== "https:") {
        return { ok: false, error: "Enter an HTTP or HTTPS cover image URL." };
      }
    } catch {
      return { ok: false, error: "Enter a valid cover image URL." };
    }
  }

  return {
    ok: true,
    values: {
      title,
      content,
      coverImageUrl: coverImageUrl || null,
      category: getStringField(formData, "category").trim() || null,
      status: rawStatus,
    },
  };
}

async function generateUniqueSlug(
  supabase: Awaited<ReturnType<typeof createClient>>,
  title: string,
  excludedBlogId?: string,
): Promise<{ slug: string } | { error: string }> {
  const baseSlug = slugifyTitle(title);
  const slugQuery = supabase
    .from("blogs")
    .select("slug")
    .like("slug", `${baseSlug}%`);
  const { data, error } = excludedBlogId
    ? await slugQuery.neq("id", excludedBlogId)
    : await slugQuery;

  if (error) {
    console.error("Unable to check admin blog slug uniqueness", error);
    return { error: `Unable to check slug availability: ${error.message}` };
  }

  if (data === null) {
    return { error: "Unable to check slug availability. Please try again." };
  }

  const existingSlugs = new Set(data.map((blog) => blog.slug));
  let slug = baseSlug;

  for (let suffix = 2; existingSlugs.has(slug); suffix += 1) {
    slug = `${baseSlug}-${suffix}`;
  }

  return { slug };
}

function actionError(operation: string, error: { message: string }) {
  console.error(`Unable to ${operation} admin blog`, error);
  return {
    error: `Unable to ${operation} blog: ${error.message}`,
  };
}

export async function createBlog(
  _previousState: BlogActionState,
  formData: FormData,
): Promise<BlogActionState> {
  const { supabase, userId } = await requireBlogAccess();
  const result = readBlogValues(formData);

  if (!result.ok) {
    return { error: result.error };
  }

  const { values } = result;
  const slugResult = await generateUniqueSlug(supabase, values.title);

  if ("error" in slugResult) {
    return { error: slugResult.error };
  }

  const { error } = await supabase.from("blogs").insert({
    title: values.title,
    slug: slugResult.slug,
    excerpt: generateExcerpt(values.content),
    content: values.content,
    cover_image_url: values.coverImageUrl,
    category: values.category,
    status: values.status,
    author_id: userId,
    published_at:
      values.status === "published" ? new Date().toISOString() : null,
  });

  if (error) {
    return actionError("save", error);
  }

  revalidatePath("/admin/blogs");
  redirect("/admin/blogs");
}

export async function updateBlog(
  blogId: string,
  _previousState: BlogActionState,
  formData: FormData,
): Promise<BlogActionState> {
  const { supabase } = await requireBlogAccess();
  const result = readBlogValues(formData);

  if (!result.ok) {
    return { error: result.error };
  }

  const { values } = result;
  const { data: existingBlog, error: fetchError } = await supabase
    .from("blogs")
    .select("title, slug, published_at")
    .eq("id", blogId)
    .maybeSingle();

  if (fetchError) {
    return actionError("load", fetchError);
  }

  if (!existingBlog) {
    return { error: "Blog not found or you do not have permission to edit it." };
  }

  let slug = existingBlog.slug;

  if (values.title !== existingBlog.title.trim()) {
    const slugResult = await generateUniqueSlug(
      supabase,
      values.title,
      blogId,
    );

    if ("error" in slugResult) {
      return { error: slugResult.error };
    }

    slug = slugResult.slug;
  }

  const publishedAt =
    values.status === "published" && !existingBlog.published_at
      ? new Date().toISOString()
      : existingBlog.published_at;
  const { data: updatedBlog, error } = await supabase
    .from("blogs")
    .update({
      title: values.title,
      slug,
      excerpt: generateExcerpt(values.content),
      content: values.content,
      cover_image_url: values.coverImageUrl,
      category: values.category,
      status: values.status,
      published_at: publishedAt,
      updated_at: new Date().toISOString(),
    })
    .eq("id", blogId)
    .select("id")
    .maybeSingle();

  if (error) {
    return actionError("save", error);
  }

  if (!updatedBlog) {
    return { error: "Blog not found or you do not have permission to edit it." };
  }

  revalidatePath("/admin/blogs");
  redirect("/admin/blogs");
}

export async function deleteBlog(
  blogId: string,
  previousState: BlogActionState,
  formData: FormData,
): Promise<BlogActionState> {
  if (
    !previousState ||
    (typeof previousState.error !== "string" && previousState.error !== null)
  ) {
    return { error: "Invalid delete request. Please refresh and try again." };
  }

  if (formData.get("confirmDelete") !== "yes") {
    return { error: "Please confirm that you want to delete this blog." };
  }

  const { supabase, role } = await requireBlogAccess();

  if (role !== "admin" && role !== "editor") {
    return { error: "Only Admins and Editors can delete blogs." };
  }

  const { data: deletedBlog, error } = await supabase
    .from("blogs")
    .delete()
    .eq("id", blogId)
    .select("id")
    .maybeSingle();

  if (error) {
    return actionError("delete", error);
  }

  if (!deletedBlog) {
    return { error: "Blog not found or you do not have permission to delete it." };
  }

  revalidatePath("/admin/blogs");
  redirect("/admin/blogs");
}
