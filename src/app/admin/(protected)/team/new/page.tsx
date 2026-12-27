import Link from "next/link";
import { Suspense } from "react";
import { io } from "next/cache";
import { redirect } from "next/navigation";
import AdminPageLoading from "@/components/admin/AdminPageLoading";
import { getCurrentAdminProfile } from "@/lib/admin/profile";
import TeamMemberForm from "../TeamMemberForm";
import { createTeamMember } from "../actions";

export default function NewTeamMemberPage() {
  return (
    <Suspense fallback={<AdminPageLoading />}>
      <NewTeamMemberContent />
    </Suspense>
  );
}

async function NewTeamMemberContent() {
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
        href="/admin/team"
        className="text-sm font-semibold text-[#2F4A2A] hover:underline"
      >
        Back to Team
      </Link>
      <p className="mb-2 mt-5 text-sm font-semibold uppercase tracking-wide text-[#1F2937]/70">
        Organisation
      </p>
      <h1 className="mb-6 text-3xl font-bold text-[#1F2937]">
        New Team Member
      </h1>
      <TeamMemberForm action={createTeamMember} userId={profile.userId} />
    </section>
  );
}
