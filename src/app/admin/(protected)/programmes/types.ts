export type ProgrammeStatus = "draft" | "published";

export type ProgrammeActionState = {
  error: string | null;
};

export type ProgrammeFormAction = (
  previousState: ProgrammeActionState,
  formData: FormData,
) => Promise<ProgrammeActionState>;

export type AdminProgrammeListItem = {
  id: string;
  title: string;
  slug: string;
  cover_image_url: string | null;
  status: ProgrammeStatus;
  sort_order: number;
  created_at: string;
};

export type AdminProgramme = AdminProgrammeListItem & {
  description: string;
  excerpt: string | null;
  icon: string | null;
  tag: string | null;
};
