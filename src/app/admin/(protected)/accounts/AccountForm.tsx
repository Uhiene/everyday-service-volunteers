"use client";

import { useActionState } from "react";
import { adminRoleLabels, adminRoles } from "@/lib/admin/roles";
import type { AccountsActionState, AdminAccount } from "./types";
import { updateAdminAccount } from "./actions";

const initialState: AccountsActionState = { error: null };
const fieldClassName =
  "w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-2.5 text-[#1F2937] focus:border-[#2F4A2A] focus:outline-none focus:ring-2 focus:ring-[#EAF2E6]";

export default function AccountForm({ account }: { account: AdminAccount }) {
  const [state, formAction, isPending] = useActionState(
    updateAdminAccount.bind(null, account.id),
    initialState,
  );

  return (
    <form
      action={formAction}
      className="max-w-2xl space-y-5 rounded-2xl border border-[#E5E7EB] bg-white p-5 sm:p-7"
    >
      <div>
        <label
          htmlFor="account-full-name"
          className="mb-1.5 block text-sm font-semibold text-[#1F2937]"
        >
          Full name
        </label>
        <input
          id="account-full-name"
          name="full_name"
          type="text"
          required
          maxLength={120}
          defaultValue={account.full_name ?? ""}
          className={fieldClassName}
        />
      </div>

      <div>
        <label
          htmlFor="account-email"
          className="mb-1.5 block text-sm font-semibold text-[#1F2937]"
        >
          Email (read-only)
        </label>
        <input
          id="account-email"
          type="email"
          readOnly
          value={account.email ?? ""}
          placeholder="Email unavailable"
          className={`${fieldClassName} bg-[#F9FAFB]`}
        />
      </div>

      <div>
        <label
          htmlFor="account-role"
          className="mb-1.5 block text-sm font-semibold text-[#1F2937]"
        >
          Role
        </label>
        <select
          id="account-role"
          name="role"
          defaultValue={account.role}
          className={fieldClassName}
        >
          {adminRoles.map((role) => (
            <option key={role} value={role}>
              {adminRoleLabels[role]}
            </option>
          ))}
        </select>
      </div>

      <p className="text-sm leading-6 text-[#1F2937]/70">
        An Admin cannot remove their own Admin access or demote the last
        remaining Admin.
      </p>

      {state.error ? (
        <p
          role="alert"
          className="rounded-lg border border-[#E5E7EB] bg-[#F9FAFB] px-4 py-3 text-sm font-semibold text-[#1F2937]"
        >
          {state.error}
        </p>
      ) : null}

      <div className="border-t border-[#E5E7EB] pt-5">
        <button
          type="submit"
          disabled={isPending}
          className="rounded-lg bg-[#2F4A2A] px-5 py-2.5 font-semibold text-white hover:bg-[#22371F] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isPending ? "Saving..." : "Save Account"}
        </button>
      </div>
    </form>
  );
}
