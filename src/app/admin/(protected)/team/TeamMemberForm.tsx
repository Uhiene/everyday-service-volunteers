"use client";

import { useActionState, useState } from "react";
import CoverImageField from "@/components/admin/CoverImageField";
import type { AdminTeamMember, TeamMemberFormAction } from "./types";
import DeleteTeamMemberButton from "./DeleteTeamMemberButton";

const initialState = { error: null };
const fieldClassName =
  "w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-2.5 text-[#1F2937] placeholder:text-[#1F2937]/50 focus:border-[#2F4A2A] focus:outline-none focus:ring-2 focus:ring-[#EAF2E6]";

export default function TeamMemberForm({
  member,
  action,
  userId,
  canDelete = false,
}: {
  member?: AdminTeamMember;
  action: TeamMemberFormAction;
  userId: string;
  canDelete?: boolean;
}) {
  const [state, formAction, isPending] = useActionState(action, initialState);
  const [photoUrl, setPhotoUrl] = useState(member?.photo_url ?? "");
  const [isUploading, setIsUploading] = useState(false);

  return (
    <div className="max-w-3xl">
      <form
        action={formAction}
        className="space-y-5 rounded-2xl border border-[#E5E7EB] bg-white p-5 sm:p-7"
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label
              htmlFor="team-full-name"
              className="mb-1.5 block text-sm font-semibold text-[#1F2937]"
            >
              Full name
            </label>
            <input
              id="team-full-name"
              name="full_name"
              type="text"
              required
              maxLength={200}
              defaultValue={member?.full_name ?? ""}
              className={fieldClassName}
            />
          </div>
          <div>
            <label
              htmlFor="team-role-title"
              className="mb-1.5 block text-sm font-semibold text-[#1F2937]"
            >
              Role title
            </label>
            <input
              id="team-role-title"
              name="role_title"
              type="text"
              required
              maxLength={200}
              defaultValue={member?.role_title ?? ""}
              className={fieldClassName}
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="team-bio"
            className="mb-1.5 block text-sm font-semibold text-[#1F2937]"
          >
            Biography
          </label>
          <textarea
            id="team-bio"
            name="bio"
            required
            rows={8}
            defaultValue={member?.bio ?? ""}
            className={fieldClassName}
          />
        </div>

        <div>
          <label
            htmlFor="team-email"
            className="mb-1.5 block text-sm font-semibold text-[#1F2937]"
          >
            Email (optional, not shown publicly)
          </label>
          <input
            id="team-email"
            name="email"
            type="email"
            maxLength={320}
            defaultValue={member?.email ?? ""}
            className={fieldClassName}
          />
        </div>

        <CoverImageField
          bucket="team-images"
          userId={userId}
          value={photoUrl}
          onChange={setPhotoUrl}
          isSaving={isPending}
          onUploadingChange={setIsUploading}
          fieldName="photo_url"
          label="Photo"
          previewAlt="Team member photo preview"
        />

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label
              htmlFor="team-sort-order"
              className="mb-1.5 block text-sm font-semibold text-[#1F2937]"
            >
              Sort order
            </label>
            <input
              id="team-sort-order"
              name="sort_order"
              type="number"
              required
              min={0}
              step={1}
              defaultValue={member?.sort_order ?? 0}
              className={fieldClassName}
            />
          </div>
          <div>
            <label
              htmlFor="team-status"
              className="mb-1.5 block text-sm font-semibold text-[#1F2937]"
            >
              Status
            </label>
            <select
              id="team-status"
              name="status"
              defaultValue={member?.status ?? "draft"}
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
            {isUploading
              ? "Wait for upload..."
              : isPending
                ? "Saving..."
                : "Save Team Member"}
          </button>
          {member && canDelete ? (
            <DeleteTeamMemberButton
              memberId={member.id}
              fullName={member.full_name}
            />
          ) : null}
        </div>
      </form>
    </div>
  );
}
