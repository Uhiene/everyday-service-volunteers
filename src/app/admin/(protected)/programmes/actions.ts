"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { canAccessAdminPath } from "@/lib/admin/roles";
import { getCurrentAdminProfile } from "@/lib/admin/profile";
import { createClient } from "@/lib/supabase/server";
import { generateExcerpt, slugifyTitle } from "@/lib/content-text";
import type { ProgrammeActionState, ProgrammeStatus } from "./types";

type ProgrammeValues = {
  title: string;
  tag: string | null;
  description: string;
  coverImageUrl: string | null;
  status: ProgrammeStatus;
  sortOrder: number;
};

type ProgrammeValuesResult =
  | { ok: true; values: ProgrammeValues }
  | { ok: false; error: string };

async function requireProgrammeAccess() {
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

  if (!canAccessAdminPath(profile.role, "/admin/programmes")) {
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

function readProgrammeValues(formData: FormData): ProgrammeValuesResult {
  const title = getStringField(formData, "title").trim();
  const rawTag = getStringField(formData, "tag").trim();
  const description = getStringField(formData, "description");
  const coverImageUrl = getStringField(formData, "cover_image_url").trim();
  const rawStatus = getStringField(formData, "status");
  const rawSortOrder = getStringField(formData, "sort_order").trim();
  const sortOrder = Number(rawSortOrder);

  if (!title) {
    return { ok: false, error: "Enter a programme title." };
  }

  if (rawTag.length > 50) {
    return { ok: false, error: "Programme tags must be 50 characters or fewer." };
  }

  if (!description.trim()) {
    return { ok: false, error: "Enter the programme description." };
  }

  if (rawStatus !== "draft" && rawStatus !== "published") {
    return { ok: false, error: "Choose a valid programme status." };
  }

  if (
    !/^\d+$/.test(rawSortOrder) ||
    !Number.isSafeInteger(sortOrder) ||
    sortOrder < 0
  ) {
    return {
      ok: false,
      error: "Sort order must be a whole number greater than or equal to zero.",
    };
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
      tag: rawTag || null,
      description,
      coverImageUrl: coverImageUrl || null,
      status: rawStatus,
      sortOrder,
    },
  };
}

async function generateUniqueProgrammeSlug(
  supabase: Awaited<ReturnType<typeof createClient>>,
  title: string,
  excludedProgrammeId?: string,
): Promise<{ slug: string } | { error: string }> {
  const baseSlug = slugifyTitle(title, "programme");
  const slugQuery = supabase
    .from("programmes")
    .select("slug")
    .like("slug", `${baseSlug}%`);
  const { data, error } = excludedProgrammeId
    ? await slugQuery.neq("id", excludedProgrammeId)
    : await slugQuery;

  if (error) {
    console.error("Unable to check admin programme slug uniqueness", error);
    return { error: `Unable to check slug availability: ${error.message}` };
  }

  if (data === null) {
    return { error: "Unable to check slug availability. Please try again." };
  }

  const existingSlugs = new Set(data.map((programme) => programme.slug));
  let slug = baseSlug;

  for (let suffix = 2; existingSlugs.has(slug); suffix += 1) {
    slug = `${baseSlug}-${suffix}`;
  }

  return { slug };
}

function actionError(operation: string, error: { message: string }) {
  console.error(`Unable to ${operation} admin programme`, error);
  return {
    error: `Unable to ${operation} programme: ${error.message}`,
  };
}

export async function createProgramme(
  _previousState: ProgrammeActionState,
  formData: FormData,
): Promise<ProgrammeActionState> {
  const { supabase, userId } = await requireProgrammeAccess();
  const result = readProgrammeValues(formData);

  if (!result.ok) {
    return { error: result.error };
  }

  const { values } = result;
  const slugResult = await generateUniqueProgrammeSlug(
    supabase,
    values.title,
  );

  if ("error" in slugResult) {
    return { error: slugResult.error };
  }

  const { error } = await supabase.from("programmes").insert({
    title: values.title,
    tag: values.tag,
    slug: slugResult.slug,
    description: values.description,
    excerpt: generateExcerpt(values.description),
    cover_image_url: values.coverImageUrl,
    status: values.status,
    sort_order: values.sortOrder,
    author_id: userId,
  });

  if (error) {
    return actionError("save", error);
  }

  revalidatePath("/admin/programmes");
  revalidatePath("/");
  redirect("/admin/programmes");
}

export async function updateProgramme(
  programmeId: string,
  _previousState: ProgrammeActionState,
  formData: FormData,
): Promise<ProgrammeActionState> {
  const { supabase } = await requireProgrammeAccess();
  const result = readProgrammeValues(formData);

  if (!result.ok) {
    return { error: result.error };
  }

  const { values } = result;
  const { data: existingProgramme, error: fetchError } = await supabase
    .from("programmes")
    .select("title, slug")
    .eq("id", programmeId)
    .maybeSingle();

  if (fetchError) {
    return actionError("load", fetchError);
  }

  if (!existingProgramme) {
    return {
      error: "Programme not found or you do not have permission to edit it.",
    };
  }

  let slug = existingProgramme.slug;

  if (values.title !== existingProgramme.title.trim()) {
    const slugResult = await generateUniqueProgrammeSlug(
      supabase,
      values.title,
      programmeId,
    );

    if ("error" in slugResult) {
      return { error: slugResult.error };
    }

    slug = slugResult.slug;
  }

  const { data: updatedProgramme, error } = await supabase
    .from("programmes")
    .update({
      title: values.title,
      tag: values.tag,
      slug,
      description: values.description,
      excerpt: generateExcerpt(values.description),
      cover_image_url: values.coverImageUrl,
      status: values.status,
      sort_order: values.sortOrder,
      updated_at: new Date().toISOString(),
    })
    .eq("id", programmeId)
    .select("id")
    .maybeSingle();

  if (error) {
    return actionError("save", error);
  }

  if (!updatedProgramme) {
    return {
      error: "Programme not found or you do not have permission to edit it.",
    };
  }

  revalidatePath("/admin/programmes");
  revalidatePath("/");
  redirect("/admin/programmes");
}

export async function deleteProgramme(
  programmeId: string,
  previousState: ProgrammeActionState,
  formData: FormData,
): Promise<ProgrammeActionState> {
  if (
    !previousState ||
    (typeof previousState.error !== "string" && previousState.error !== null)
  ) {
    return { error: "Invalid delete request. Please refresh and try again." };
  }

  if (formData.get("confirmDelete") !== "yes") {
    return { error: "Please confirm that you want to delete this programme." };
  }

  const { supabase, role } = await requireProgrammeAccess();

  if (role !== "admin" && role !== "editor") {
    return { error: "Only Admins and Editors can delete programmes." };
  }

  const { data: deletedProgramme, error } = await supabase
    .from("programmes")
    .delete()
    .eq("id", programmeId)
    .select("id")
    .maybeSingle();

  if (error) {
    return actionError("delete", error);
  }

  if (!deletedProgramme) {
    return {
      error: "Programme not found or you do not have permission to delete it.",
    };
  }

  revalidatePath("/admin/programmes");
  revalidatePath("/");
  redirect("/admin/programmes");
}
