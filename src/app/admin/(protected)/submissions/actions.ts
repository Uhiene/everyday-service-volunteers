"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { canAccessAdminPath } from "@/lib/admin/roles";
import { getCurrentAdminProfile } from "@/lib/admin/profile";
import { createClient } from "@/lib/supabase/server";
import type {
  EditableSubmissionStatus,
  SubmissionActionState,
} from "./types";

async function requireSubmissionAccess() {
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

  if (!canAccessAdminPath(profile.role, "/admin/submissions")) {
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

function actionError(operation: string, error: { message: string }) {
  console.error(`Unable to ${operation} form submission`, error);
  return {
    error: `Unable to ${operation} submission: ${error.message}`,
    success: null,
  };
}

export async function updateSubmissionStatus(
  submissionId: string,
  _previousState: SubmissionActionState,
  formData: FormData,
): Promise<SubmissionActionState> {
  const { supabase } = await requireSubmissionAccess();
  const rawStatus = getStringField(formData, "status");

  if (
    rawStatus !== "read" &&
    rawStatus !== "replied" &&
    rawStatus !== "archived"
  ) {
    return {
      error: "Choose Read, Replied or Archived.",
      success: null,
    };
  }

  const status: EditableSubmissionStatus = rawStatus;
  const { data, error } = await supabase
    .from("form_submissions")
    .update({ status })
    .eq("id", submissionId)
    .select("id")
    .maybeSingle();

  if (error) {
    return actionError("update", error);
  }

  if (!data) {
    return {
      error: "Submission not found or you do not have permission to update it.",
      success: null,
    };
  }

  revalidatePath("/admin/submissions");
  revalidatePath(`/admin/submissions/${encodeURIComponent(submissionId)}`);
  return { error: null, success: "Status updated." };
}

export async function deleteSubmission(
  submissionId: string,
  _previousState: SubmissionActionState,
  formData: FormData,
): Promise<SubmissionActionState> {
  if (formData.get("confirmDelete") !== "yes") {
    return {
      error: "Please confirm that you want to delete this submission.",
      success: null,
    };
  }

  const { supabase, role } = await requireSubmissionAccess();

  if (role !== "admin") {
    return {
      error: "Only Admins can delete form submissions.",
      success: null,
    };
  }

  const { data, error } = await supabase
    .from("form_submissions")
    .delete()
    .eq("id", submissionId)
    .select("id")
    .maybeSingle();

  if (error) {
    return actionError("delete", error);
  }

  if (!data) {
    return {
      error: "Submission not found or you do not have permission to delete it.",
      success: null,
    };
  }

  revalidatePath("/admin/submissions");
  redirect("/admin/submissions");
}
