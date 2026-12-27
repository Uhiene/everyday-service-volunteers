"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { canAccessAdminPath } from "@/lib/admin/roles";
import { getCurrentAdminProfile } from "@/lib/admin/profile";
import { createClient } from "@/lib/supabase/server";
import { generateExcerpt, slugifyTitle } from "@/lib/content-text";
import type { CampaignActionState, CampaignStatus } from "./types";

type CampaignValues = {
  title: string;
  description: string;
  coverImageUrl: string | null;
  goalAmount: number;
  raisedAmount: number;
  status: CampaignStatus;
  sortOrder: number;
};

type CampaignValuesResult =
  | { ok: true; values: CampaignValues }
  | { ok: false; error: string };

async function requireCampaignAccess() {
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

  if (!canAccessAdminPath(profile.role, "/admin/campaigns")) {
    redirect("/admin?access=denied");
  }

  return {
    supabase: await createClient(),
    userId: profile.userId,
    role: profile.role,
  };
}

function getStringField(formData: FormData, name: string) {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

function readNonNegativeInteger(value: string) {
  const trimmed = value.trim();

  if (!/^\d+$/.test(trimmed)) {
    return null;
  }

  const number = Number(trimmed);
  return Number.isSafeInteger(number) ? number : null;
}

function readCampaignValues(formData: FormData): CampaignValuesResult {
  const title = getStringField(formData, "title").trim();
  const description = getStringField(formData, "description");
  const coverImageUrl = getStringField(formData, "cover_image_url").trim();
  const goalAmount = readNonNegativeInteger(
    getStringField(formData, "goal_amount"),
  );
  const raisedAmount = readNonNegativeInteger(
    getStringField(formData, "raised_amount"),
  );
  const sortOrder = readNonNegativeInteger(
    getStringField(formData, "sort_order"),
  );
  const rawStatus = getStringField(formData, "status");

  if (!title) {
    return { ok: false, error: "Enter a campaign title." };
  }

  if (title.length > 200) {
    return { ok: false, error: "Campaign title must be 200 characters or fewer." };
  }

  if (!description.trim()) {
    return { ok: false, error: "Enter the campaign description." };
  }

  if (goalAmount === null || goalAmount < 1) {
    return { ok: false, error: "Enter a whole-number goal greater than zero." };
  }

  if (raisedAmount === null) {
    return { ok: false, error: "Enter a non-negative whole-number raised amount." };
  }

  if (sortOrder === null) {
    return {
      ok: false,
      error: "Sort order must be a whole number greater than or equal to zero.",
    };
  }

  if (
    rawStatus !== "draft" &&
    rawStatus !== "published" &&
    rawStatus !== "completed"
  ) {
    return { ok: false, error: "Choose a valid campaign status." };
  }

  if (coverImageUrl) {
    try {
      const url = new URL(coverImageUrl);

      if (url.protocol !== "http:" && url.protocol !== "https:") {
        return { ok: false, error: "Enter an HTTP or HTTPS cover image URL." };
      }
    } catch {
      return { ok: false, error: "Enter a valid cover image URL." };
    }
  }

  return {
    ok: true,
    values: {
      title,
      description,
      coverImageUrl: coverImageUrl || null,
      goalAmount,
      raisedAmount,
      status: rawStatus,
      sortOrder,
    },
  };
}

async function generateUniqueCampaignSlug(
  supabase: Awaited<ReturnType<typeof createClient>>,
  title: string,
  excludedCampaignId?: string,
): Promise<{ slug: string } | { error: string }> {
  const baseSlug = slugifyTitle(title, "campaign");
  const slugQuery = supabase
    .from("campaigns")
    .select("slug")
    .like("slug", `${baseSlug}%`);
  const { data, error } = excludedCampaignId
    ? await slugQuery.neq("id", excludedCampaignId)
    : await slugQuery;

  if (error) {
    console.error("Unable to check admin campaign slug uniqueness", error);
    return { error: `Unable to check slug availability: ${error.message}` };
  }

  if (data === null) {
    return { error: "Unable to check slug availability. Please try again." };
  }

  const existingSlugs = new Set(data.map((campaign) => campaign.slug));
  let slug = baseSlug;

  for (let suffix = 2; existingSlugs.has(slug); suffix += 1) {
    slug = `${baseSlug}-${suffix}`;
  }

  return { slug };
}

function actionError(operation: string, error: { message: string }) {
  console.error(`Unable to ${operation} admin campaign`, error);
  return {
    error: `Unable to ${operation} campaign: ${error.message}`,
  };
}

export async function createCampaign(
  _previousState: CampaignActionState,
  formData: FormData,
): Promise<CampaignActionState> {
  const { supabase, userId } = await requireCampaignAccess();
  const result = readCampaignValues(formData);

  if (!result.ok) {
    return { error: result.error };
  }

  const { values } = result;
  const slugResult = await generateUniqueCampaignSlug(supabase, values.title);

  if ("error" in slugResult) {
    return { error: slugResult.error };
  }

  const { error } = await supabase.from("campaigns").insert({
    title: values.title,
    slug: slugResult.slug,
    description: values.description,
    excerpt: generateExcerpt(values.description),
    cover_image_url: values.coverImageUrl,
    goal_amount: values.goalAmount,
    raised_amount: values.raisedAmount,
    currency: "NGN",
    status: values.status,
    sort_order: values.sortOrder,
    author_id: userId,
  });

  if (error) {
    return actionError("save", error);
  }

  revalidatePath("/admin/campaigns");
  revalidatePath("/donate");
  redirect("/admin/campaigns");
}

export async function updateCampaign(
  campaignId: string,
  _previousState: CampaignActionState,
  formData: FormData,
): Promise<CampaignActionState> {
  const { supabase } = await requireCampaignAccess();
  const result = readCampaignValues(formData);

  if (!result.ok) {
    return { error: result.error };
  }

  const { values } = result;
  const { data: existingCampaign, error: fetchError } = await supabase
    .from("campaigns")
    .select("title, slug")
    .eq("id", campaignId)
    .maybeSingle();

  if (fetchError) {
    return actionError("load", fetchError);
  }

  if (!existingCampaign) {
    return {
      error: "Campaign not found or you do not have permission to edit it.",
    };
  }

  let slug = existingCampaign.slug;

  if (values.title !== existingCampaign.title.trim()) {
    const slugResult = await generateUniqueCampaignSlug(
      supabase,
      values.title,
      campaignId,
    );

    if ("error" in slugResult) {
      return { error: slugResult.error };
    }

    slug = slugResult.slug;
  }

  const { data: updatedCampaign, error } = await supabase
    .from("campaigns")
    .update({
      title: values.title,
      slug,
      description: values.description,
      excerpt: generateExcerpt(values.description),
      cover_image_url: values.coverImageUrl,
      goal_amount: values.goalAmount,
      raised_amount: values.raisedAmount,
      currency: "NGN",
      status: values.status,
      sort_order: values.sortOrder,
      updated_at: new Date().toISOString(),
    })
    .eq("id", campaignId)
    .select("id")
    .maybeSingle();

  if (error) {
    return actionError("save", error);
  }

  if (!updatedCampaign) {
    return {
      error: "Campaign not found or you do not have permission to edit it.",
    };
  }

  revalidatePath("/admin/campaigns");
  revalidatePath("/donate");
  redirect("/admin/campaigns");
}

export async function deleteCampaign(
  campaignId: string,
  previousState: CampaignActionState,
  formData: FormData,
): Promise<CampaignActionState> {
  if (
    !previousState ||
    (typeof previousState.error !== "string" && previousState.error !== null)
  ) {
    return { error: "Invalid delete request. Please refresh and try again." };
  }

  if (formData.get("confirmDelete") !== "yes") {
    return { error: "Please confirm that you want to delete this campaign." };
  }

  const { supabase, role } = await requireCampaignAccess();

  if (role !== "admin" && role !== "editor") {
    return { error: "Only Admins and Editors can delete campaigns." };
  }

  const { data: deletedCampaign, error } = await supabase
    .from("campaigns")
    .delete()
    .eq("id", campaignId)
    .select("id")
    .maybeSingle();

  if (error) {
    return actionError("delete", error);
  }

  if (!deletedCampaign) {
    return {
      error: "Campaign not found or you do not have permission to delete it.",
    };
  }

  revalidatePath("/admin/campaigns");
  revalidatePath("/donate");
  redirect("/admin/campaigns");
}
