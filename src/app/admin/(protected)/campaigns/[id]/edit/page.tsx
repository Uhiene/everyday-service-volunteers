import Link from "next/link";
import { Suspense } from "react";
import { io } from "next/cache";
import { notFound, redirect } from "next/navigation";
import AdminPageLoading from "@/components/admin/AdminPageLoading";
import { getCurrentAdminProfile } from "@/lib/admin/profile";
import { createClient } from "@/lib/supabase/server";
import CampaignForm from "../../CampaignForm";
import { updateCampaign } from "../../actions";
import type { AdminCampaign } from "../../types";

export default function EditAdminCampaignPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<AdminPageLoading />}>
      <EditAdminCampaignContent params={params} />
    </Suspense>
  );
}

async function EditAdminCampaignContent({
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
    .from("campaigns")
    .select(
      "id, title, slug, description, excerpt, cover_image_url, goal_amount, raised_amount, status, sort_order, created_at",
    )
    .eq("id", id)
    .maybeSingle();

  if (error) {
    console.error("Unable to load campaign for editing", error);
    throw new Error("Unable to load campaign for editing.", { cause: error });
  }

  if (!data) {
    notFound();
  }

  if (
    data.status !== "draft" &&
    data.status !== "published" &&
    data.status !== "completed"
  ) {
    throw new Error(`Campaign ${data.id} has an unsupported status.`);
  }

  const campaign: AdminCampaign = {
    id: data.id,
    title: data.title,
    slug: data.slug,
    description: data.description,
    excerpt: data.excerpt,
    cover_image_url: data.cover_image_url,
    goal_amount: data.goal_amount,
    raised_amount: data.raised_amount,
    status: data.status,
    sort_order: data.sort_order,
    created_at: data.created_at,
  };
  const canDelete =
    profile.role === "admin" || profile.role === "editor";

  return (
    <section>
      <Link
        href="/admin/campaigns"
        className="text-sm font-semibold text-[#2F4A2A] hover:underline"
      >
        Back to Campaigns
      </Link>
      <p className="mb-2 mt-5 text-sm font-semibold uppercase tracking-wide text-[#1F2937]/70">
        Fundraising
      </p>
      <h1 className="mb-6 text-3xl font-bold text-[#1F2937]">
        Edit Campaign
      </h1>
      <CampaignForm
        campaign={campaign}
        action={updateCampaign.bind(null, id)}
        userId={profile.userId}
        canDelete={canDelete}
      />
    </section>
  );
}
