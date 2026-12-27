"use client";

import { useActionState, useState } from "react";
import CoverImageField from "@/components/admin/CoverImageField";
import type { AdminCampaign, CampaignFormAction } from "./types";
import DeleteCampaignButton from "./DeleteCampaignButton";

const initialState = { error: null };
const fieldClassName =
  "w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-2.5 text-[#1F2937] placeholder:text-[#1F2937]/50 focus:border-[#2F4A2A] focus:outline-none focus:ring-2 focus:ring-[#EAF2E6]";

export default function CampaignForm({
  campaign,
  action,
  userId,
  canDelete = false,
}: {
  campaign?: AdminCampaign;
  action: CampaignFormAction;
  userId: string;
  canDelete?: boolean;
}) {
  const [state, formAction, isPending] = useActionState(action, initialState);
  const [coverImageUrl, setCoverImageUrl] = useState(
    campaign?.cover_image_url ?? "",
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
            htmlFor="campaign-title"
            className="mb-1.5 block text-sm font-semibold text-[#1F2937]"
          >
            Title
          </label>
          <input
            id="campaign-title"
            name="title"
            type="text"
            required
            maxLength={200}
            defaultValue={campaign?.title ?? ""}
            className={fieldClassName}
          />
        </div>

        <div>
          <label
            htmlFor="campaign-description"
            className="mb-1.5 block text-sm font-semibold text-[#1F2937]"
          >
            Description
          </label>
          <textarea
            id="campaign-description"
            name="description"
            required
            rows={14}
            defaultValue={campaign?.description ?? ""}
            className={fieldClassName}
          />
        </div>

        <CoverImageField
          bucket="campaign-images"
          userId={userId}
          value={coverImageUrl}
          onChange={setCoverImageUrl}
          isSaving={isPending}
          onUploadingChange={setIsUploading}
        />

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label
              htmlFor="campaign-goal-amount"
              className="mb-1.5 block text-sm font-semibold text-[#1F2937]"
            >
              Goal amount (₦)
            </label>
            <input
              id="campaign-goal-amount"
              name="goal_amount"
              type="number"
              required
              min={1}
              step={1}
              defaultValue={campaign?.goal_amount ?? ""}
              className={fieldClassName}
            />
          </div>
          <div>
            <label
              htmlFor="campaign-raised-amount"
              className="mb-1.5 block text-sm font-semibold text-[#1F2937]"
            >
              Raised amount (₦)
            </label>
            <input
              id="campaign-raised-amount"
              name="raised_amount"
              type="number"
              required
              min={0}
              step={1}
              defaultValue={campaign?.raised_amount ?? 0}
              className={fieldClassName}
            />
            <p className="mt-2 text-xs leading-5 text-[#1F2937]/70">
              Manual starting amount only. Online donations will update this
              automatically later.
            </p>
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label
              htmlFor="campaign-status"
              className="mb-1.5 block text-sm font-semibold text-[#1F2937]"
            >
              Status
            </label>
            <select
              id="campaign-status"
              name="status"
              defaultValue={campaign?.status ?? "draft"}
              className={fieldClassName}
            >
              <option value="draft">Draft</option>
              <option value="published">Published</option>
              <option value="completed">Completed</option>
            </select>
          </div>
          <div>
            <label
              htmlFor="campaign-sort-order"
              className="mb-1.5 block text-sm font-semibold text-[#1F2937]"
            >
              Sort order
            </label>
            <input
              id="campaign-sort-order"
              name="sort_order"
              type="number"
              required
              min={0}
              step={1}
              defaultValue={campaign?.sort_order ?? 0}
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
                : "Save Campaign"}
          </button>
          {campaign && canDelete ? (
            <DeleteCampaignButton
              campaignId={campaign.id}
              campaignTitle={campaign.title}
            />
          ) : null}
        </div>
      </form>
    </div>
  );
}
