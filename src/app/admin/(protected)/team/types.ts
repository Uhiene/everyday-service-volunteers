export type TeamMemberStatus = "draft" | "published";

export type TeamMemberActionState = {
  error: string | null;
};

export type TeamMemberFormAction = (
  previousState: TeamMemberActionState,
  formData: FormData,
) => Promise<TeamMemberActionState>;

export type AdminTeamMemberListItem = {
  id: string;
  full_name: string;
  role_title: string;
  photo_url: string | null;
  status: TeamMemberStatus;
  sort_order: number;
  created_at: string;
};

export type AdminTeamMember = AdminTeamMemberListItem & {
  bio: string;
  email: string | null;
};
