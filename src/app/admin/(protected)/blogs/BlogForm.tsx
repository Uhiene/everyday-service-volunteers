"use client";

import { useActionState, useState } from "react";
import CoverImageField from "@/components/admin/CoverImageField";
import { generateExcerpt } from "@/lib/content-text";
import type { AdminBlog, BlogFormAction } from "./types";
import DeleteBlogButton from "./DeleteBlogButton";

const initialState = { error: null };

const fieldClassName =
  "w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-2.5 text-[#1F2937] placeholder:text-[#1F2937]/50 focus:border-[#2F4A2A] focus:outline-none focus:ring-2 focus:ring-[#EAF2E6]";

export default function BlogForm({
  blog,
  action,
  userId,
  canDelete = false,
}: {
  blog?: AdminBlog;
  action: BlogFormAction;
  userId: string;
  canDelete?: boolean;
}) {
  const [state, formAction, isPending] = useActionState(action, initialState);
  const [title, setTitle] = useState(blog?.title ?? "");
  const [content, setContent] = useState(blog?.content ?? "");
  const [coverImageUrl, setCoverImageUrl] = useState(
    blog?.cover_image_url ?? "",
  );
  const [isUploading, setIsUploading] = useState(false);

  return (
    <div className="max-w-3xl">
      <form
        action={formAction}
        className="space-y-5 rounded-2xl border border-[#E5E7EB] bg-white p-5 sm:p-7"
      >
        <div>
          <label
            htmlFor="title"
            className="mb-1.5 block text-sm font-semibold text-[#1F2937]"
          >
            Title
          </label>
          <input
            id="title"
            name="title"
            type="text"
            required
            maxLength={200}
            value={title}
            onChange={(event) => {
              setTitle(event.target.value);
            }}
            className={fieldClassName}
          />
        </div>

        <div>
          <label
            htmlFor="content"
            className="mb-1.5 block text-sm font-semibold text-[#1F2937]"
          >
            Content
          </label>
          <textarea
            id="content"
            name="content"
            required
            rows={16}
            value={content}
            onChange={(event) => setContent(event.target.value)}
            className={fieldClassName}
          />
          <p className="mt-2 rounded-lg border border-[#E5E7EB] bg-[#F9FAFB] px-4 py-3 text-sm text-[#1F2937]/80">
            <span className="font-semibold text-[#1F2937]">
              Preview summary:
            </span>{" "}
            {generateExcerpt(content) || "Add content to generate a summary."}
          </p>
        </div>

        <CoverImageField
          bucket="blog-images"
          userId={userId}
          value={coverImageUrl}
          onChange={setCoverImageUrl}
          isSaving={isPending}
          onUploadingChange={setIsUploading}
        />

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label
              htmlFor="category"
              className="mb-1.5 block text-sm font-semibold text-[#1F2937]"
            >
              Category
            </label>
            <input
              id="category"
              name="category"
              type="text"
              maxLength={100}
              defaultValue={blog?.category ?? ""}
              className={fieldClassName}
            />
          </div>
          <div>
            <label
              htmlFor="status"
              className="mb-1.5 block text-sm font-semibold text-[#1F2937]"
            >
              Status
            </label>
            <select
              id="status"
              name="status"
              defaultValue={blog?.status ?? "draft"}
              className={fieldClassName}
            >
              <option value="draft">Draft</option>
              <option value="published">Published</option>
            </select>
          </div>
        </div>

        {state.error ? (
          <p
            role="alert"
            className="rounded-lg border border-[#E5E7EB] bg-[#F9FAFB] px-4 py-3 text-sm font-semibold text-[#1F2937]"
          >
            {state.error}
          </p>
        ) : null}

        <div className="flex flex-wrap items-center gap-3 border-t border-[#E5E7EB] pt-5">
          <button
            type="submit"
            disabled={isPending || isUploading}
            className="rounded-lg bg-[#2F4A2A] px-5 py-2.5 font-semibold text-white hover:bg-[#22371F] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isUploading ? "Wait for upload..." : isPending ? "Saving..." : "Save Blog"}
          </button>
          {blog && canDelete ? (
            <DeleteBlogButton blogId={blog.id} blogTitle={blog.title} />
          ) : null}
        </div>
      </form>
    </div>
  );
}
