import Link from "next/link";
import { Suspense } from "react";
import { io } from "next/cache";
import { notFound, redirect } from "next/navigation";
import AdminPageLoading from "@/components/admin/AdminPageLoading";
import { getCurrentAdminProfile } from "@/lib/admin/profile";
import { createClient } from "@/lib/supabase/server";
import ProgrammeForm from "../../ProgrammeForm";
import { updateProgramme } from "../../actions";
import type { AdminProgramme } from "../../types";

export default function EditAdminProgrammePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<AdminPageLoading />}>
      <EditAdminProgrammeContent params={params} />
    </Suspense>
  );
}

async function EditAdminProgrammeContent({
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
    .from("programmes")
    .select(
      "id, title, slug, tag, description, excerpt, cover_image_url, icon, status, sort_order, created_at",
    )
    .eq("id", id)
    .maybeSingle();

  if (error) {
    console.error("Unable to load admin programme for editing", error);
    throw new Error("Unable to load programme for editing.", { cause: error });
  }

  if (!data) {
    notFound();
  }

  if (data.status !== "draft" && data.status !== "published") {
    throw new Error(`Programme ${data.id} has an unsupported status.`);
  }

  const programme: AdminProgramme = {
    id: data.id,
    title: data.title,
    tag: data.tag,
    slug: data.slug,
    description: data.description,
    excerpt: data.excerpt,
    cover_image_url: data.cover_image_url,
    icon: data.icon,
    status: data.status,
    sort_order: data.sort_order,
    created_at: data.created_at,
  };
  const canDelete =
    profile.role === "admin" || profile.role === "editor";

  return (
    <section>
      <Link
        href="/admin/programmes"
        className="text-sm font-semibold text-[#2F4A2A] hover:underline"
      >
        Back to Programmes
      </Link>
      <p className="mb-2 mt-5 text-sm font-semibold uppercase tracking-wide text-[#1F2937]/70">
        Community
      </p>
      <h1 className="mb-6 text-3xl font-bold text-[#1F2937]">
        Edit Programme
      </h1>
      <ProgrammeForm
        programme={programme}
        action={updateProgramme.bind(null, id)}
        userId={profile.userId}
        canDelete={canDelete}
      />
    </section>
  );
}
