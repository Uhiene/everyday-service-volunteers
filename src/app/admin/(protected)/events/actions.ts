"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { canAccessAdminPath } from "@/lib/admin/roles";
import { getCurrentAdminProfile } from "@/lib/admin/profile";
import { createClient } from "@/lib/supabase/server";
import { generateExcerpt, slugifyTitle } from "@/lib/content-text";
import type { EventActionState, EventStatus } from "./types";

type EventValues = {
  title: string;
  description: string;
  coverImageUrl: string | null;
  category: string | null;
  location: string;
  eventDate: string;
  endDate: string | null;
  status: EventStatus;
};

type EventValuesResult =
  | { ok: true; values: EventValues }
  | { ok: false; error: string };

async function requireEventAccess() {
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

  if (!canAccessAdminPath(profile.role, "/admin/events")) {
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

function isValidDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function readEventValues(formData: FormData): EventValuesResult {
  const title = getStringField(formData, "title").trim();
  const description = getStringField(formData, "description");
  const location = getStringField(formData, "location").trim();
  const eventDate = getStringField(formData, "event_date").trim();
  const endDate = getStringField(formData, "end_date").trim();
  const coverImageUrl = getStringField(formData, "cover_image_url").trim();
  const rawStatus = getStringField(formData, "status");

  if (!title) {
    return { ok: false, error: "Enter an event title." };
  }

  if (!description.trim()) {
    return { ok: false, error: "Enter the event description." };
  }

  if (!location) {
    return { ok: false, error: "Enter the event location." };
  }

  if (!isValidDate(eventDate)) {
    return { ok: false, error: "Enter a valid event date." };
  }

  if (endDate && !isValidDate(endDate)) {
    return { ok: false, error: "Enter a valid end date." };
  }

  if (endDate && endDate < eventDate) {
    return { ok: false, error: "The end date cannot be before the event date." };
  }

  if (rawStatus !== "draft" && rawStatus !== "published") {
    return { ok: false, error: "Choose a valid event status." };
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
      description,
      coverImageUrl: coverImageUrl || null,
      category: getStringField(formData, "category").trim() || null,
      location,
      eventDate,
      endDate: endDate || null,
      status: rawStatus,
    },
  };
}

async function generateUniqueEventSlug(
  supabase: Awaited<ReturnType<typeof createClient>>,
  title: string,
  excludedEventId?: string,
): Promise<{ slug: string } | { error: string }> {
  const baseSlug = slugifyTitle(title);
  const slugQuery = supabase
    .from("events")
    .select("slug")
    .like("slug", `${baseSlug}%`);
  const { data, error } = excludedEventId
    ? await slugQuery.neq("id", excludedEventId)
    : await slugQuery;

  if (error) {
    console.error("Unable to check admin event slug uniqueness", error);
    return { error: `Unable to check slug availability: ${error.message}` };
  }

  if (data === null) {
    return { error: "Unable to check slug availability. Please try again." };
  }

  const existingSlugs = new Set(data.map((event) => event.slug));
  let slug = baseSlug;

  for (let suffix = 2; existingSlugs.has(slug); suffix += 1) {
    slug = `${baseSlug}-${suffix}`;
  }

  return { slug };
}

function actionError(operation: string, error: { message: string }) {
  console.error(`Unable to ${operation} admin event`, error);
  return {
    error: `Unable to ${operation} event: ${error.message}`,
  };
}

export async function createEvent(
  _previousState: EventActionState,
  formData: FormData,
): Promise<EventActionState> {
  const { supabase, userId } = await requireEventAccess();
  const result = readEventValues(formData);

  if (!result.ok) {
    return { error: result.error };
  }

  const { values } = result;
  const slugResult = await generateUniqueEventSlug(supabase, values.title);

  if ("error" in slugResult) {
    return { error: slugResult.error };
  }

  const { error } = await supabase.from("events").insert({
    title: values.title,
    slug: slugResult.slug,
    description: values.description,
    excerpt: generateExcerpt(values.description),
    location: values.location,
    event_date: values.eventDate,
    end_date: values.endDate,
    cover_image_url: values.coverImageUrl,
    category: values.category,
    status: values.status,
    author_id: userId,
  });

  if (error) {
    return actionError("save", error);
  }

  revalidatePath("/admin/events");
  revalidatePath("/events");
  redirect("/admin/events");
}

export async function updateEvent(
  eventId: string,
  _previousState: EventActionState,
  formData: FormData,
): Promise<EventActionState> {
  const { supabase } = await requireEventAccess();
  const result = readEventValues(formData);

  if (!result.ok) {
    return { error: result.error };
  }

  const { values } = result;
  const { data: existingEvent, error: fetchError } = await supabase
    .from("events")
    .select("title, slug")
    .eq("id", eventId)
    .maybeSingle();

  if (fetchError) {
    return actionError("load", fetchError);
  }

  if (!existingEvent) {
    return { error: "Event not found or you do not have permission to edit it." };
  }

  let slug = existingEvent.slug;

  if (values.title !== existingEvent.title.trim()) {
    const slugResult = await generateUniqueEventSlug(
      supabase,
      values.title,
      eventId,
    );

    if ("error" in slugResult) {
      return { error: slugResult.error };
    }

    slug = slugResult.slug;
  }

  const { data: updatedEvent, error } = await supabase
    .from("events")
    .update({
      title: values.title,
      slug,
      description: values.description,
      excerpt: generateExcerpt(values.description),
      location: values.location,
      event_date: values.eventDate,
      end_date: values.endDate,
      cover_image_url: values.coverImageUrl,
      category: values.category,
      status: values.status,
      updated_at: new Date().toISOString(),
    })
    .eq("id", eventId)
    .select("id")
    .maybeSingle();

  if (error) {
    return actionError("save", error);
  }

  if (!updatedEvent) {
    return { error: "Event not found or you do not have permission to edit it." };
  }

  revalidatePath("/admin/events");
  revalidatePath("/events");
  revalidatePath(`/events/${slug}`);
  redirect("/admin/events");
}

export async function deleteEvent(
  eventId: string,
  previousState: EventActionState,
  formData: FormData,
): Promise<EventActionState> {
  if (
    !previousState ||
    (typeof previousState.error !== "string" && previousState.error !== null)
  ) {
    return { error: "Invalid delete request. Please refresh and try again." };
  }

  if (formData.get("confirmDelete") !== "yes") {
    return { error: "Please confirm that you want to delete this event." };
  }

  const { supabase, role } = await requireEventAccess();

  if (role !== "admin" && role !== "editor") {
    return { error: "Only Admins and Editors can delete events." };
  }

  const { data: deletedEvent, error } = await supabase
    .from("events")
    .delete()
    .eq("id", eventId)
    .select("id")
    .maybeSingle();

  if (error) {
    return actionError("delete", error);
  }

  if (!deletedEvent) {
    return { error: "Event not found or you do not have permission to delete it." };
  }

  revalidatePath("/admin/events");
  revalidatePath("/events");
  redirect("/admin/events");
}
