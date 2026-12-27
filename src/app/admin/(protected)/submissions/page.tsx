import { Suspense } from "react";
import { io } from "next/cache";
import { redirect } from "next/navigation";
import AdminPageLoading from "@/components/admin/AdminPageLoading";
import { canAccessAdminPath } from "@/lib/admin/roles";
import { getCurrentAdminProfile } from "@/lib/admin/profile";
import { createClient } from "@/lib/supabase/server";
import SubmissionList from "./SubmissionList";
import type { AdminSubmissionListItem } from "./types";

export default function AdminSubmissionsPage() {
  return (
    <Suspense fallback={<AdminPageLoading />}>
      <AdminSubmissionsContent />
    </Suspense>
  );
}

async function AdminSubmissionsContent() {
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

  if (!canAccessAdminPath(profile.role, "/admin/submissions")) {
    redirect("/admin?access=denied");
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("form_submissions")
    .select(
      "id, form_type, full_name, email, subject, message, status, created_at",
    )
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Unable to load form submissions", error);
    throw new Error("Unable to load form submissions.", { cause: error });
  }

  if (data === null) {
    throw new Error("The form submissions query returned no data.");
  }

  const submissions: AdminSubmissionListItem[] = data.map((submission) => {
    if (
      submission.form_type !== "contact" &&
      submission.form_type !== "volunteer"
    ) {
      throw new Error(
        `Submission ${submission.id} has an unsupported form type.`,
      );
    }

    if (
      submission.status !== "new" &&
      submission.status !== "read" &&
      submission.status !== "replied" &&
      submission.status !== "archived"
    ) {
      throw new Error(`Submission ${submission.id} has an unsupported status.`);
    }

    return {
      id: submission.id,
      form_type: submission.form_type,
      full_name: submission.full_name,
      email: submission.email,
      subject: submission.subject,
      message: submission.message,
      status: submission.status,
      created_at: submission.created_at,
    };
  });

  return <SubmissionList submissions={submissions} />;
}
