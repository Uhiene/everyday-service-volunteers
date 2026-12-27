import { Suspense } from "react";
import { io } from "next/cache";
import AdminPageLoading from "@/components/admin/AdminPageLoading";
import { getCurrentAdminProfile } from "@/lib/admin/profile";
import { createClient } from "@/lib/supabase/server";
import ProgrammeList from "./ProgrammeList";
import type { AdminProgrammeListItem } from "./types";

export default function AdminProgrammesPage() {
  return (
    <Suspense fallback={<AdminPageLoading />}>
      <AdminProgrammesContent />
    </Suspense>
  );
}

async function AdminProgrammesContent() {
  await io();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("programmes")
    .select("id, title, slug, cover_image_url, status, sort_order, created_at")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });

  if (error) {
    console.error("Unable to load admin programmes", error);
    throw new Error("Unable to load programmes.", { cause: error });
  }

  if (data === null) {
    throw new Error("The programmes query returned no data.");
  }

  const programmes: AdminProgrammeListItem[] = data.map((programme) => {
    if (programme.status !== "draft" && programme.status !== "published") {
      throw new Error(`Programme ${programme.id} has an unsupported status.`);
    }

    return {
      id: programme.id,
      title: programme.title,
      slug: programme.slug,
      cover_image_url: programme.cover_image_url,
      status: programme.status,
      sort_order: programme.sort_order,
      created_at: programme.created_at,
    };
  });
  const profile = await getCurrentAdminProfile();
  const canDelete =
    profile.status === "authorised" &&
    (profile.role === "admin" || profile.role === "editor");

  return <ProgrammeList programmes={programmes} canDelete={canDelete} />;
}
