export type CampaignStatus = "draft" | "published" | "completed";

export type CampaignActionState = {
  error: string | null;
};

export type CampaignFormAction = (
  previousState: CampaignActionState,
  formData: FormData,
) => Promise<CampaignActionState>;

export type AdminCampaignListItem = {
  id: string;
  title: string;
  slug: string;
  cover_image_url: string | null;
  goal_amount: number;
  raised_amount: number;
  status: CampaignStatus;
  sort_order: number;
  created_at: string;
};

export type AdminCampaign = AdminCampaignListItem & {
  description: string;
  excerpt: string | null;
};
