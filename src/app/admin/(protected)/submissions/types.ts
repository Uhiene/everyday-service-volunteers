export type SubmissionFormType = "contact" | "volunteer";
export type SubmissionStatus = "new" | "read" | "replied" | "archived";
export type EditableSubmissionStatus = Exclude<SubmissionStatus, "new">;

export type SubmissionActionState = {
  error: string | null;
  success: string | null;
};

export type SubmissionAction = (
  previousState: SubmissionActionState,
  formData: FormData,
) => Promise<SubmissionActionState>;

export type AdminSubmissionListItem = {
  id: string;
  form_type: SubmissionFormType;
  full_name: string;
  email: string;
  subject: string | null;
  message: string;
  status: SubmissionStatus;
  created_at: string;
};

export type AdminSubmission = AdminSubmissionListItem & {
  phone: string | null;
  extra_data: unknown;
};
