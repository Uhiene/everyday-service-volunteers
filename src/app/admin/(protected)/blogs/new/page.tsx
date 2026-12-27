import Link from "next/link";
import { Suspense } from "react";
import { io } from "next/cache";
import { redirect } from "next/navigation";
import AdminPageLoading from "@/components/admin/AdminPageLoading";
import { getCurrentAdminProfile } from "@/lib/admin/profile";
import BlogForm from "../BlogForm";
import { createBlog } from "../actions";

export default function NewAdminBlogPage() {
  return (
    <Suspense fallback={<AdminPageLoading />}>
      <NewAdminBlogContent />
    </Suspense>
  );
}

async function NewAdminBlogContent() {
  await io();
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
      <h1 className="mb-6 text-3xl font-bold text-[#1F2937]">New Blog</h1>
      <BlogForm action={createBlog} userId={profile.userId} />
    </section>
  );
}
