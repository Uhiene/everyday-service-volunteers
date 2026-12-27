import { Suspense } from "react";
import { io } from "next/cache";
import AdminPageLoading from "@/components/admin/AdminPageLoading";
import { getCurrentAdminProfile } from "@/lib/admin/profile";
import { createClient } from "@/lib/supabase/server";
import CampaignList from "./CampaignList";
import type { AdminCampaignListItem } from "./types";

export default function AdminCampaignsPage() {
  return (
    <Suspense fallback={<AdminPageLoading />}>
      <AdminCampaignsContent />
    </Suspense>
  );
}

async function AdminCampaignsContent() {
  await io();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("campaigns")
    .select(
      "id, title, slug, cover_image_url, goal_amount, raised_amount, status, sort_order, created_at",
    )
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });

  if (error) {
    console.error("Unable to load admin campaigns", error);
    throw new Error("Unable to load campaigns.", { cause: error });
  }

  if (data === null) {
    throw new Error("The campaigns query returned no data.");
  }

  const campaigns: AdminCampaignListItem[] = data.map((campaign) => {
    if (
      campaign.status !== "draft" &&
      campaign.status !== "published" &&
      campaign.status !== "completed"
    ) {
      throw new Error(`Campaign ${campaign.id} has an unsupported status.`);
    }

    return {
      id: campaign.id,
      title: campaign.title,
      slug: campaign.slug,
      cover_image_url: campaign.cover_image_url,
      goal_amount: campaign.goal_amount,
      raised_amount: campaign.raised_amount,
      status: campaign.status,
      sort_order: campaign.sort_order,
      created_at: campaign.created_at,
    };
  });
  const profile = await getCurrentAdminProfile();
  const canDelete =
    profile.status === "authorised" &&
    (profile.role === "admin" || profile.role === "editor");

  return <CampaignList campaigns={campaigns} canDelete={canDelete} />;
}
