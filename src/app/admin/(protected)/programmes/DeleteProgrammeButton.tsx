"use client";

import { useActionState, type FormEvent } from "react";
import { deleteProgramme } from "./actions";
import type { ProgrammeActionState } from "./types";

const initialState: ProgrammeActionState = { error: null };

export default function DeleteProgrammeButton({
  programmeId,
  programmeTitle,
}: {
  programmeId: string;
  programmeTitle: string;
}) {
  const [state, formAction, isPending] = useActionState(
    deleteProgramme.bind(null, programmeId),
    initialState,
  );

  function confirmDelete(event: FormEvent<HTMLFormElement>) {
    if (
      !window.confirm(
        `Delete "${programmeTitle}"? This cannot be undone.`,
      )
    ) {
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
          className="rounded-lg border border-[#2F4A2A] px-3 py-2 text-sm font-semibold text-[#2F4A2A] hover:bg-[#EAF2E6] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isPending ? "Deleting..." : "Delete"}
        </button>
      </form>
      {state.error ? (
        <p role="alert" className="mt-2 max-w-48 text-xs text-[#1F2937]">
          {state.error}
        </p>
      ) : null}
    </div>
  );
}
