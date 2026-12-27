import Link from "next/link";
import { Suspense } from "react";
import { io } from "next/cache";
import { notFound, redirect } from "next/navigation";
import AdminPageLoading from "@/components/admin/AdminPageLoading";
import { getCurrentAdminProfile } from "@/lib/admin/profile";
import { createClient } from "@/lib/supabase/server";
import TeamMemberForm from "../../TeamMemberForm";
import { updateTeamMember } from "../../actions";
import type { AdminTeamMember } from "../../types";

export default function EditTeamMemberPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<AdminPageLoading />}>
      <EditTeamMemberContent params={params} />
    </Suspense>
  );
}

async function EditTeamMemberContent({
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
    .from("team_members")
    .select(
      "id, full_name, role_title, bio, photo_url, email, sort_order, status, created_at",
    )
    .eq("id", id)
    .maybeSingle();

  if (error) {
    console.error("Unable to load team member for editing", error);
    throw new Error("Unable to load team member for editing.", { cause: error });
  }

  if (!data) {
    notFound();
  }

  if (data.status !== "draft" && data.status !== "published") {
    throw new Error(`Team member ${data.id} has an unsupported status.`);
  }

  const member: AdminTeamMember = {
    id: data.id,
    full_name: data.full_name,
    role_title: data.role_title,
    bio: data.bio,
    photo_url: data.photo_url,
    email: data.email,
    sort_order: data.sort_order,
    status: data.status,
    created_at: data.created_at,
  };
  const canDelete =
    profile.role === "admin" || profile.role === "editor";

  return (
    <section>
      <Link
        href="/admin/team"
        className="text-sm font-semibold text-[#2F4A2A] hover:underline"
      >
        Back to Team
      </Link>
      <p className="mb-2 mt-5 text-sm font-semibold uppercase tracking-wide text-[#1F2937]/70">
        Organisation
      </p>
      <h1 className="mb-6 text-3xl font-bold text-[#1F2937]">
        Edit Team Member
      </h1>
      <TeamMemberForm
        member={member}
        action={updateTeamMember.bind(null, id)}
        userId={profile.userId}
        canDelete={canDelete}
      />
    </section>
  );
}
