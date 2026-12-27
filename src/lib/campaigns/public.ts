import "server-only";

import { createClient } from "@/lib/supabase/server";

export type PublishedCampaign = {
  id: string;
  title: string;
  slug: string;
  description: string;
  excerpt: string | null;
  cover_image_url: string | null;
  goal_amount: number;
  raised_amount: number;
  status: "published" | "completed";
};

export async function getPublicCampaigns(): Promise<PublishedCampaign[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("campaigns")
    .select(
      "id, title, slug, description, excerpt, cover_image_url, goal_amount, raised_amount, status, sort_order, created_at",
    )
    .in("status", ["published", "completed"])
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });

  if (error) {
    console.error("Unable to load public campaigns", error);
    throw new Error("Unable to load public campaigns.", { cause: error });
  }

  if (data === null) {
    throw new Error("The public campaigns query returned no data.");
  }

  return data.map((campaign) => {
    if (campaign.status !== "published" && campaign.status !== "completed") {
      throw new Error(`Campaign ${campaign.id} has an unsupported status.`);
    }

    return {
      id: campaign.id,
      title: campaign.title,
      slug: campaign.slug,
      description: campaign.description,
      excerpt: campaign.excerpt,
      cover_image_url: campaign.cover_image_url,
      goal_amount: campaign.goal_amount,
      raised_amount: campaign.raised_amount,
      status: campaign.status,
    };
  });
}
