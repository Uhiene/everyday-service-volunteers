import Link from "next/link";
import { Suspense } from "react";
import { io } from "next/cache";
import { notFound, redirect } from "next/navigation";
import AdminPageLoading from "@/components/admin/AdminPageLoading";
import { getCurrentAdminProfile } from "@/lib/admin/profile";
import { createClient } from "@/lib/supabase/server";
import EventForm from "../../EventForm";
import { updateEvent } from "../../actions";
import type { AdminEvent } from "../../types";

export default function EditAdminEventPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<AdminPageLoading />}>
      <EditAdminEventContent params={params} />
    </Suspense>
  );
}

async function EditAdminEventContent({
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
    .from("events")
    .select(
      "id, title, slug, description, excerpt, location, event_date, end_date, cover_image_url, category, status",
    )
    .eq("id", id)
    .maybeSingle();

  if (error) {
    console.error("Unable to load admin event for editing", error);
    throw new Error("Unable to load event for editing.", { cause: error });
  }

  if (!data) {
    notFound();
  }

  if (data.status !== "draft" && data.status !== "published") {
    throw new Error(`Event ${data.id} has an unsupported status.`);
  }

  const event: AdminEvent = {
    id: data.id,
    title: data.title,
    slug: data.slug,
    description: data.description,
    excerpt: data.excerpt,
    location: data.location,
    event_date: data.event_date,
    end_date: data.end_date,
    cover_image_url: data.cover_image_url,
    category: data.category,
    status: data.status,
  };
  const canDelete =
    profile.role === "admin" || profile.role === "editor";

  return (
    <section>
      <Link
        href="/admin/events"
        className="text-sm font-semibold text-[#2F4A2A] hover:underline"
      >
        Back to Events
      </Link>
      <p className="mb-2 mt-5 text-sm font-semibold uppercase tracking-wide text-[#1F2937]/70">
        Community
      </p>
      <h1 className="mb-6 text-3xl font-bold text-[#1F2937]">Edit Event</h1>
      <EventForm
        event={event}
        action={updateEvent.bind(null, id)}
        userId={profile.userId}
        canDelete={canDelete}
      />
    </section>
  );
}
