"use client";

import { useActionState, type FormEvent } from "react";
import { deleteFinanceTransaction } from "./actions";
import type { FinanceActionState } from "./types";

const initialState: FinanceActionState = { error: null };

export default function DeleteFinanceTransactionButton({
  transactionId,
  description,
}: {
  transactionId: string;
  description: string;
}) {
  const [state, formAction, isPending] = useActionState(
    deleteFinanceTransaction.bind(null, transactionId),
    initialState,
  );

  function confirmDelete(event: FormEvent<HTMLFormElement>) {
    if (!window.confirm(`Delete "${description}"? This cannot be undone.`)) {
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
