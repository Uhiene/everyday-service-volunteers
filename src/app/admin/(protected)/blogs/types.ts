export type BlogStatus = "draft" | "published";

export type BlogActionState = {
  error: string | null;
};

export type BlogFormAction = (
  previousState: BlogActionState,
  formData: FormData,
) => Promise<BlogActionState>;

export type AdminBlogListItem = {
  id: string;
  title: string;
  slug: string;
  category: string | null;
  status: BlogStatus;
  published_at: string | null;
  created_at: string;
};

export type AdminBlog = AdminBlogListItem & {
  excerpt: string | null;
  content: string | null;
  cover_image_url: string | null;
};
