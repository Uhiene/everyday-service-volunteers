"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  adminRoleLabels,
  adminRoles,
  type AdminRole,
} from "@/lib/admin/roles";
import type { AdminAccount } from "./types";

const dateFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

export default function AccountsList({
  accounts,
}: {
  accounts: AdminAccount[];
}) {
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");

  const filteredAccounts = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();

    return accounts.filter((account) => {
      const matchesRole =
        roleFilter === "all" || account.role === roleFilter;
      const matchesSearch =
        !query ||
        `${account.full_name ?? ""} ${account.email ?? ""}`
          .toLocaleLowerCase()
          .includes(query);

      return matchesRole && matchesSearch;
    });
  }, [accounts, roleFilter, search]);

  return (
    <section className="overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white shadow-sm">
      <div className="grid gap-3 border-b border-[#E5E7EB] bg-[#F9FAFB] p-4 sm:grid-cols-2">
        <label className="text-xs font-semibold text-[#1F2937]/80">
          Search name / email
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.currentTarget.value)}
            placeholder="Search accounts"
            className="mt-1.5 w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-2.5 text-sm font-normal text-[#1F2937] placeholder:text-[#1F2937]/50"
          />
        </label>
        <label className="text-xs font-semibold text-[#1F2937]/80">
          Filter by role
          <select
            value={roleFilter}
            onChange={(event) => setRoleFilter(event.currentTarget.value)}
            className="mt-1.5 w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-2.5 text-sm font-normal text-[#1F2937]"
          >
            <option value="all">All roles</option>
            {adminRoles.map((role: AdminRole) => (
              <option key={role} value={role}>
                {adminRoleLabels[role]}
              </option>
            ))}
          </select>
        </label>
      </div>

      {filteredAccounts.length ? (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="bg-white text-xs uppercase tracking-wide text-[#1F2937]/70">
              <tr>
                <th className="px-4 py-3 font-semibold">Full name</th>
                <th className="px-4 py-3 font-semibold">Email</th>
                <th className="px-4 py-3 font-semibold">Role</th>
                <th className="px-4 py-3 font-semibold">Created</th>
                <th className="px-4 py-3 text-right font-semibold">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E7EB]">
              {filteredAccounts.map((account) => (
                <tr key={account.id}>
                  <td className="px-4 py-4 font-medium text-[#1F2937]">
                    {account.full_name?.trim() || "Name not assigned"}
                  </td>
                  <td className="px-4 py-4 text-[#1F2937]/80">
                    {account.email ?? "Email unavailable"}
                  </td>
                  <td className="px-4 py-4">
                    <span className="inline-flex rounded-full bg-[#2F4A2A] px-3 py-1 text-xs font-semibold text-white">
                      {adminRoleLabels[account.role]}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-4 py-4 text-[#1F2937]/75">
                    {dateFormatter.format(new Date(account.created_at))}
                  </td>
                  <td className="px-4 py-4 text-right">
                    <Link
                      href={`/admin/accounts/${account.id}/edit`}
                      className="inline-flex rounded-lg border border-[#2F4A2A] px-3 py-2 text-xs font-semibold text-[#2F4A2A] hover:bg-[#EAF2E6]"
                    >
                      Edit
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="p-8 text-center text-sm text-[#1F2937]/70">
          {accounts.length
            ? "No accounts match these filters."
            : "No staff accounts found."}
        </p>
      )}
    </section>
  );
}
