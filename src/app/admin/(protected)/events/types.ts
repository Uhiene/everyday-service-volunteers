export type EventStatus = "draft" | "published";

export type EventActionState = {
  error: string | null;
};

export type EventFormAction = (
  previousState: EventActionState,
  formData: FormData,
) => Promise<EventActionState>;

export type AdminEventListItem = {
  id: string;
  title: string;
  slug: string;
  category: string | null;
  location: string;
  event_date: string;
  end_date: string | null;
  status: EventStatus;
};

export type AdminEvent = AdminEventListItem & {
  description: string;
  excerpt: string | null;
  cover_image_url: string | null;
};
