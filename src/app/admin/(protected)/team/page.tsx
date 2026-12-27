import { Suspense } from "react";
import { io } from "next/cache";
import AdminPageLoading from "@/components/admin/AdminPageLoading";
import { getCurrentAdminProfile } from "@/lib/admin/profile";
import { createClient } from "@/lib/supabase/server";
import TeamMemberList from "./TeamMemberList";
import type { AdminTeamMemberListItem } from "./types";

export default function AdminTeamPage() {
  return (
    <Suspense fallback={<AdminPageLoading />}>
      <AdminTeamContent />
    </Suspense>
  );
}

async function AdminTeamContent() {
  await io();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("team_members")
    .select(
      "id, full_name, role_title, photo_url, status, sort_order, created_at",
    )
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });

  if (error) {
    console.error("Unable to load admin team members", error);
    throw new Error("Unable to load team members.", { cause: error });
  }

  if (data === null) {
    throw new Error("The team members query returned no data.");
  }

  const members: AdminTeamMemberListItem[] = data.map((member) => {
    if (member.status !== "draft" && member.status !== "published") {
      throw new Error(`Team member ${member.id} has an unsupported status.`);
    }

    return {
      id: member.id,
      full_name: member.full_name,
      role_title: member.role_title,
      photo_url: member.photo_url,
      status: member.status,
      sort_order: member.sort_order,
      created_at: member.created_at,
    };
  });
  const profile = await getCurrentAdminProfile();
  const canDelete =
    profile.status === "authorised" &&
    (profile.role === "admin" || profile.role === "editor");

  return <TeamMemberList members={members} canDelete={canDelete} />;
}
