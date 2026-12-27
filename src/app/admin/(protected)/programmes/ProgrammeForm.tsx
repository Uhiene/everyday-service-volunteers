"use client";

import { useActionState, useState } from "react";
import CoverImageField from "@/components/admin/CoverImageField";
import type { AdminProgramme, ProgrammeFormAction } from "./types";
import DeleteProgrammeButton from "./DeleteProgrammeButton";

const initialState = { error: null };
const fieldClassName =
  "w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-2.5 text-[#1F2937] placeholder:text-[#1F2937]/50 focus:border-[#2F4A2A] focus:outline-none focus:ring-2 focus:ring-[#EAF2E6]";

export default function ProgrammeForm({
  programme,
  action,
  userId,
  canDelete = false,
}: {
  programme?: AdminProgramme;
  action: ProgrammeFormAction;
  userId: string;
  canDelete?: boolean;
}) {
  const [state, formAction, isPending] = useActionState(action, initialState);
  const [coverImageUrl, setCoverImageUrl] = useState(
    programme?.cover_image_url ?? "",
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
            htmlFor="programme-title"
            className="mb-1.5 block text-sm font-semibold text-[#1F2937]"
          >
            Title
          </label>
          <input
            id="programme-title"
            name="title"
            type="text"
            required
            maxLength={200}
            defaultValue={programme?.title ?? ""}
            className={fieldClassName}
          />
        </div>

        <div>
          <label
            htmlFor="programme-tag"
            className="mb-1.5 block text-sm font-semibold text-[#1F2937]"
          >
            Tag
          </label>
          <input
            id="programme-tag"
            name="tag"
            type="text"
            maxLength={50}
            defaultValue={programme?.tag ?? ""}
            placeholder="e.g. Health, Welfare, Education, Community"
            className={fieldClassName}
          />
        </div>

        <div>
          <label
            htmlFor="programme-description"
            className="mb-1.5 block text-sm font-semibold text-[#1F2937]"
          >
            Description
          </label>
          <textarea
            id="programme-description"
            name="description"
            required
            rows={14}
            defaultValue={programme?.description ?? ""}
            className={fieldClassName}
          />
        </div>

        <CoverImageField
          bucket="programme-images"
          userId={userId}
          value={coverImageUrl}
          onChange={setCoverImageUrl}
          isSaving={isPending}
          onUploadingChange={setIsUploading}
        />

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label
              htmlFor="programme-status"
              className="mb-1.5 block text-sm font-semibold text-[#1F2937]"
            >
              Status
            </label>
            <select
              id="programme-status"
              name="status"
              defaultValue={programme?.status ?? "draft"}
              className={fieldClassName}
            >
              <option value="draft">Draft</option>
              <option value="published">Published</option>
            </select>
          </div>
          <div>
            <label
              htmlFor="programme-sort-order"
              className="mb-1.5 block text-sm font-semibold text-[#1F2937]"
            >
              Sort order
            </label>
            <input
              id="programme-sort-order"
              name="sort_order"
              type="number"
              required
              min={0}
              step={1}
              defaultValue={programme?.sort_order ?? 0}
              className={fieldClassName}
            />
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
            {isUploading
              ? "Wait for upload..."
              : isPending
                ? "Saving..."
                : "Save Programme"}
          </button>
          {programme && canDelete ? (
            <DeleteProgrammeButton
              programmeId={programme.id}
              programmeTitle={programme.title}
            />
          ) : null}
        </div>
      </form>
    </div>
  );
}
