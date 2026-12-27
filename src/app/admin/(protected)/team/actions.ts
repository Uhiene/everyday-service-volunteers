"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { canAccessAdminPath } from "@/lib/admin/roles";
import { getCurrentAdminProfile } from "@/lib/admin/profile";
import { createClient } from "@/lib/supabase/server";
import type {
  TeamMemberActionState,
  TeamMemberStatus,
} from "./types";

type TeamMemberValues = {
  fullName: string;
  roleTitle: string;
  bio: string;
  email: string | null;
  photoUrl: string | null;
  sortOrder: number;
  status: TeamMemberStatus;
};

type TeamMemberValuesResult =
  | { ok: true; values: TeamMemberValues }
  | { ok: false; error: string };

async function requireTeamAccess() {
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

  if (!canAccessAdminPath(profile.role, "/admin/team")) {
    redirect("/admin?access=denied");
  }

  return {
    supabase: await createClient(),
    role: profile.role,
  };
}

function getStringField(formData: FormData, name: string) {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

function readTeamMemberValues(formData: FormData): TeamMemberValuesResult {
  const fullName = getStringField(formData, "full_name").trim();
  const roleTitle = getStringField(formData, "role_title").trim();
  const bio = getStringField(formData, "bio");
  const email = getStringField(formData, "email").trim();
  const photoUrl = getStringField(formData, "photo_url").trim();
  const rawSortOrder = getStringField(formData, "sort_order").trim();
  const sortOrder = Number(rawSortOrder);
  const rawStatus = getStringField(formData, "status");

  if (!fullName) {
    return { ok: false, error: "Enter the team member's full name." };
  }

  if (!roleTitle) {
    return { ok: false, error: "Enter the team member's role title." };
  }

  if (!bio.trim()) {
    return { ok: false, error: "Enter the team member's biography." };
  }

  if (
    email &&
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  ) {
    return { ok: false, error: "Enter a valid email address or leave it blank." };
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

  if (rawStatus !== "draft" && rawStatus !== "published") {
    return { ok: false, error: "Choose a valid team member status." };
  }

  if (photoUrl) {
    try {
      const url = new URL(photoUrl);

      if (url.protocol !== "http:" && url.protocol !== "https:") {
        return { ok: false, error: "Enter an HTTP or HTTPS photo URL." };
      }
    } catch {
      return { ok: false, error: "Enter a valid photo URL." };
    }
  }

  return {
    ok: true,
    values: {
      fullName,
      roleTitle,
      bio,
      email: email || null,
      photoUrl: photoUrl || null,
      sortOrder,
      status: rawStatus,
    },
  };
}

function actionError(operation: string, error: { message: string }) {
  console.error(`Unable to ${operation} admin team member`, error);
  return {
    error: `Unable to ${operation} team member: ${error.message}`,
  };
}

export async function createTeamMember(
  _previousState: TeamMemberActionState,
  formData: FormData,
): Promise<TeamMemberActionState> {
  const { supabase } = await requireTeamAccess();
  const result = readTeamMemberValues(formData);

  if (!result.ok) {
    return { error: result.error };
  }

  const { values } = result;
  const { error } = await supabase.from("team_members").insert({
    full_name: values.fullName,
    role_title: values.roleTitle,
    bio: values.bio,
    email: values.email,
    photo_url: values.photoUrl,
    sort_order: values.sortOrder,
    status: values.status,
  });

  if (error) {
    return actionError("save", error);
  }

  revalidatePath("/admin/team");
  revalidatePath("/about");
  redirect("/admin/team");
}

export async function updateTeamMember(
  memberId: string,
  _previousState: TeamMemberActionState,
  formData: FormData,
): Promise<TeamMemberActionState> {
  const { supabase } = await requireTeamAccess();
  const result = readTeamMemberValues(formData);

  if (!result.ok) {
    return { error: result.error };
  }

  const { values } = result;
  const { data: updatedMember, error } = await supabase
    .from("team_members")
    .update({
      full_name: values.fullName,
      role_title: values.roleTitle,
      bio: values.bio,
      email: values.email,
      photo_url: values.photoUrl,
      sort_order: values.sortOrder,
      status: values.status,
      updated_at: new Date().toISOString(),
    })
    .eq("id", memberId)
    .select("id")
    .maybeSingle();

  if (error) {
    return actionError("save", error);
  }

  if (!updatedMember) {
    return {
      error: "Team member not found or you do not have permission to edit them.",
    };
  }

  revalidatePath("/admin/team");
  revalidatePath("/about");
  redirect("/admin/team");
}

export async function deleteTeamMember(
  memberId: string,
  previousState: TeamMemberActionState,
  formData: FormData,
): Promise<TeamMemberActionState> {
  if (
    !previousState ||
    (typeof previousState.error !== "string" && previousState.error !== null)
  ) {
    return { error: "Invalid delete request. Please refresh and try again." };
  }

  if (formData.get("confirmDelete") !== "yes") {
    return { error: "Please confirm that you want to delete this team member." };
  }

  const { supabase, role } = await requireTeamAccess();

  if (role !== "admin" && role !== "editor") {
    return { error: "Only Admins and Editors can delete team members." };
  }

  const { data: deletedMember, error } = await supabase
    .from("team_members")
    .delete()
    .eq("id", memberId)
    .select("id")
    .maybeSingle();

  if (error) {
    return actionError("delete", error);
  }

  if (!deletedMember) {
    return {
      error: "Team member not found or you do not have permission to delete them.",
    };
  }

  revalidatePath("/admin/team");
  revalidatePath("/about");
  redirect("/admin/team");
}
