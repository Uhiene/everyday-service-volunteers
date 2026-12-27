"use client";

import { useActionState, useState } from "react";
import CoverImageField from "@/components/admin/CoverImageField";
import type { AdminEvent, EventFormAction } from "./types";
import DeleteEventButton from "./DeleteEventButton";

const initialState = { error: null };
const fieldClassName =
  "w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-2.5 text-[#1F2937] placeholder:text-[#1F2937]/50 focus:border-[#2F4A2A] focus:outline-none focus:ring-2 focus:ring-[#EAF2E6]";

export default function EventForm({
  event,
  action,
  userId,
  canDelete = false,
}: {
  event?: AdminEvent;
  action: EventFormAction;
  userId: string;
  canDelete?: boolean;
}) {
  const [state, formAction, isPending] = useActionState(action, initialState);
  const [coverImageUrl, setCoverImageUrl] = useState(
    event?.cover_image_url ?? "",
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
            htmlFor="event-title"
            className="mb-1.5 block text-sm font-semibold text-[#1F2937]"
          >
            Title
          </label>
          <input
            id="event-title"
            name="title"
            type="text"
            required
            maxLength={200}
            defaultValue={event?.title ?? ""}
            className={fieldClassName}
          />
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label
              htmlFor="event-category"
              className="mb-1.5 block text-sm font-semibold text-[#1F2937]"
            >
              Category
            </label>
            <input
              id="event-category"
              name="category"
              type="text"
              maxLength={100}
              defaultValue={event?.category ?? ""}
              className={fieldClassName}
            />
          </div>
          <div>
            <label
              htmlFor="event-location"
              className="mb-1.5 block text-sm font-semibold text-[#1F2937]"
            >
              Location
            </label>
            <input
              id="event-location"
              name="location"
              type="text"
              required
              maxLength={200}
              defaultValue={event?.location ?? ""}
              className={fieldClassName}
            />
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label
              htmlFor="event-date"
              className="mb-1.5 block text-sm font-semibold text-[#1F2937]"
            >
              Event date
            </label>
            <input
              id="event-date"
              name="event_date"
              type="date"
              required
              defaultValue={event?.event_date.slice(0, 10) ?? ""}
              className={fieldClassName}
            />
          </div>
          <div>
            <label
              htmlFor="event-end-date"
              className="mb-1.5 block text-sm font-semibold text-[#1F2937]"
            >
              End date (optional)
            </label>
            <input
              id="event-end-date"
              name="end_date"
              type="date"
              min={event?.event_date.slice(0, 10)}
              defaultValue={event?.end_date?.slice(0, 10) ?? ""}
              className={fieldClassName}
            />
          </div>
        </div>

        <CoverImageField
          bucket="event-images"
          userId={userId}
          value={coverImageUrl}
          onChange={setCoverImageUrl}
          isSaving={isPending}
          onUploadingChange={setIsUploading}
        />

        <div>
          <label
            htmlFor="event-description"
            className="mb-1.5 block text-sm font-semibold text-[#1F2937]"
          >
            Description
          </label>
          <textarea
            id="event-description"
            name="description"
            required
            rows={14}
            defaultValue={event?.description ?? ""}
            className={fieldClassName}
          />
        </div>

        <div>
          <label
            htmlFor="event-status"
            className="mb-1.5 block text-sm font-semibold text-[#1F2937]"
          >
            Status
          </label>
          <select
            id="event-status"
            name="status"
            defaultValue={event?.status ?? "draft"}
            className={fieldClassName}
          >
            <option value="draft">Draft</option>
            <option value="published">Published</option>
          </select>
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
                : "Save Event"}
          </button>
          {event && canDelete ? (
            <DeleteEventButton eventId={event.id} eventTitle={event.title} />
          ) : null}
        </div>
      </form>
    </div>
  );
}
