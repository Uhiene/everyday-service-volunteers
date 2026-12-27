"use client";

import { useActionState, type FormEvent } from "react";
import { deleteSubmission } from "./actions";
import type { SubmissionActionState } from "./types";

const initialState: SubmissionActionState = {
  error: null,
  success: null,
};

export default function DeleteSubmissionButton({
  submissionId,
}: {
  submissionId: string;
}) {
  const [state, formAction, isPending] = useActionState(
    deleteSubmission.bind(null, submissionId),
    initialState,
  );

  function confirmDelete(event: FormEvent<HTMLFormElement>) {
    if (!window.confirm("Delete this submission? This cannot be undone.")) {
      event.preventDefault();
    }
  }

  return (
    <div>
      <form action={formAction} onSubmit={confirmDelete}>
        <input type="hidden" name="confirmDelete" value="yes" />
        <button
          type="submit"
          disabled={isPending}
          className="rounded-lg border border-[#2F4A2A] px-4 py-2.5 font-semibold text-[#2F4A2A] hover:bg-[#EAF2E6] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isPending ? "Deleting..." : "Delete submission"}
        </button>
      </form>
      {state.error ? (
        <p role="alert" className="mt-2 text-sm text-[#1F2937]">
          {state.error}
        </p>
      ) : null}
    </div>
  );
}
