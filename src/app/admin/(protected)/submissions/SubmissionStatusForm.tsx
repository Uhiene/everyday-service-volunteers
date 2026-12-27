"use client";

import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { updateSubmissionStatus } from "./actions";
import type {
  EditableSubmissionStatus,
  SubmissionActionState,
} from "./types";

const initialState: SubmissionActionState = {
  error: null,
  success: null,
};

export default function SubmissionStatusForm({
  submissionId,
  status,
}: {
  submissionId: string;
  status: EditableSubmissionStatus;
}) {
  const router = useRouter();
  const [state, formAction, isPending] = useActionState(
    updateSubmissionStatus.bind(null, submissionId),
    initialState,
  );

  useEffect(() => {
    if (state.success) {
      router.refresh();
    }
  }, [router, state.success]);

  return (
    <form
      action={formAction}
      className="rounded-2xl border border-[#E5E7EB] bg-white p-5"
    >
      <label
        htmlFor="submission-status"
        className="mb-2 block text-sm font-semibold text-[#1F2937]"
      >
        Submission status
      </label>
      <div className="flex flex-col gap-3 sm:flex-row">
        <select
          id="submission-status"
          name="status"
          key={status}
          defaultValue={status}
          className="w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-2.5 text-[#1F2937] focus:border-[#2F4A2A] focus:outline-none focus:ring-2 focus:ring-[#EAF2E6] sm:max-w-xs"
        >
          <option value="read">Read</option>
          <option value="replied">Replied</option>
          <option value="archived">Archived</option>
        </select>
        <button
          type="submit"
          disabled={isPending}
          className="rounded-lg bg-[#2F4A2A] px-4 py-2.5 font-semibold text-white hover:bg-[#22371F] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isPending ? "Saving..." : "Update status"}
        </button>
      </div>
      {state.error ? (
        <p role="alert" className="mt-3 text-sm font-semibold text-[#1F2937]">
          {state.error}
        </p>
      ) : state.success ? (
        <p role="status" className="mt-3 text-sm font-semibold text-[#2F4A2A]">
          {state.success}
        </p>
      ) : null}
    </form>
  );
}
