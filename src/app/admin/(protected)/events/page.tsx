import { Suspense } from "react";
import { io } from "next/cache";
import AdminPageLoading from "@/components/admin/AdminPageLoading";
import { getCurrentAdminProfile } from "@/lib/admin/profile";
import { createClient } from "@/lib/supabase/server";
import EventList from "./EventList";
import type { AdminEventListItem } from "./types";

export default function AdminEventsPage() {
  return (
    <Suspense fallback={<AdminPageLoading />}>
      <AdminEventsContent />
    </Suspense>
  );
}

async function AdminEventsContent() {
  await io();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("events")
    .select("id, title, slug, category, location, event_date, end_date, status")
    .order("event_date", { ascending: true })
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Unable to load admin events", error);
    throw new Error("Unable to load events.", { cause: error });
  }

  if (data === null) {
    throw new Error("The events query returned no data.");
  }

  const events: AdminEventListItem[] = data.map((event) => {
    if (event.status !== "draft" && event.status !== "published") {
      throw new Error(`Event ${event.id} has an unsupported status.`);
    }

    return {
      id: event.id,
      title: event.title,
      slug: event.slug,
      category: event.category,
      location: event.location,
      event_date: event.event_date,
      end_date: event.end_date,
      status: event.status,
    };
  });
  const profile = await getCurrentAdminProfile();
  const canDelete =
    profile.status === "authorised" &&
    (profile.role === "admin" || profile.role === "editor");

  return <EventList events={events} canDelete={canDelete} />;
}
