"use client";

import { useActionState, type FormEvent } from "react";
import { deleteCampaign } from "./actions";
import type { CampaignActionState } from "./types";

const initialState: CampaignActionState = { error: null };

export default function DeleteCampaignButton({
  campaignId,
  campaignTitle,
}: {
  campaignId: string;
  campaignTitle: string;
}) {
  const [state, formAction, isPending] = useActionState(
    deleteCampaign.bind(null, campaignId),
    initialState,
  );

  function confirmDelete(event: FormEvent<HTMLFormElement>) {
    if (!window.confirm(`Delete "${campaignTitle}"? This cannot be undone.`)) {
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
