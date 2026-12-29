"use client";

import { useMemo, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  filterDonationRecords,
  formatDonationDateInLagos,
  type DonationFilters,
} from "@/lib/donations/admin-tools";
import type { AdminDonation, AdminDonationCampaign } from "./types";

export default function DonationsList({
  donations,
  campaigns,
  canManage,
}: {
  donations: AdminDonation[];
  campaigns: AdminDonationCampaign[];
  canManage: boolean;
}) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [campaignId, setCampaignId] = useState("");
  const [status, setStatus] = useState("all");
  const [voidTarget, setVoidTarget] = useState<AdminDonation | null>(null);
  const [voidReason, setVoidReason] = useState("");
  const [actionError, setActionError] = useState("");
  const [actionPending, setActionPending] = useState(false);
  const filters = useMemo<DonationFilters>(
    () => ({ search, from, to, campaignId, status }),
    [search, from, to, campaignId, status],
  );
  const filteredDonations = useMemo(
    () => filterDonationRecords(donations, filters),
    [donations, filters],
  );

  function getExportHref(format: "pdf" | "csv") {
    const params = new URLSearchParams({ format });
    if (search.trim()) params.set("search", search.trim());
    if (from) params.set("from", from);
    if (to) params.set("to", to);
    if (campaignId) params.set("campaignId", campaignId);
    if (status !== "all") params.set("status", status);
    return `/api/admin/donations/export?${params.toString()}`;
  }

  async function submitVoid(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!voidTarget) return;
    setActionPending(true);
    setActionError("");

    try {
      const response = await fetch(
        `/api/admin/donations/${encodeURIComponent(voidTarget.id)}/void`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ reason: voidReason }),
        },
      );
      await ensureApiSuccess(response, "Unable to void donation.");
      setVoidTarget(null);
      setVoidReason("");
      router.refresh();
    } catch (error) {
      setActionError(
        error instanceof Error ? error.message : "Unable to void donation.",
      );
    } finally {
      setActionPending(false);
    }
  }

  async function deleteTestDonation(donation: AdminDonation) {
    if (
      !window.confirm(
        `Permanently delete test donation ${donation.reference}? This cannot be undone.`,
      )
    ) {
      return;
    }

    setActionPending(true);
    setActionError("");
    try {
      const response = await fetch(
        `/api/admin/donations/${encodeURIComponent(donation.id)}`,
        { method: "DELETE" },
      );
      await ensureApiSuccess(response, "Unable to delete test donation.");
      router.refresh();
    } catch (error) {
      setActionError(
        error instanceof Error
          ? error.message
          : "Unable to delete test donation.",
      );
    } finally {
      setActionPending(false);
    }
  }

  return (
    <section>
      <div className="mb-6">
        <p className="mb-2 text-sm font-semibold uppercase tracking-wide text-[#1F2937]/70">
          Fundraising
        </p>
        <h1 className="text-3xl font-bold text-[#1F2937]">Donations</h1>
      </div>

      {canManage ? (
        <div className="mb-5 flex flex-wrap gap-3">
          <a
            href={getExportHref("pdf")}
            className="rounded-lg bg-[#2F4A2A] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#22371F]"
          >
            Export PDF
          </a>
          <a
            href={getExportHref("csv")}
            className="rounded-lg border border-[#2F4A2A] px-4 py-2.5 text-sm font-semibold text-[#2F4A2A] hover:bg-[#EAF2E6]"
          >
            Export CSV
          </a>
        </div>
      ) : null}

      <div className="mb-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <div>
          <label htmlFor="donation-search" className="mb-1.5 block text-sm font-semibold text-[#1F2937]">
            Search reference, donor email or name
          </label>
          <input
            id="donation-search"
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search donations"
            className="w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-2.5 text-[#1F2937] placeholder:text-[#1F2937]/50 focus:border-[#2F4A2A] focus:outline-none focus:ring-2 focus:ring-[#EAF2E6]"
          />
        </div>
        <div>
          <label htmlFor="donation-from" className="mb-1.5 block text-sm font-semibold text-[#1F2937]">
            From date
          </label>
          <input
            id="donation-from"
            type="date"
            value={from}
            onChange={(event) => setFrom(event.target.value)}
            className="w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-2.5 text-[#1F2937] focus:border-[#2F4A2A] focus:outline-none focus:ring-2 focus:ring-[#EAF2E6]"
          />
        </div>
        <div>
          <label htmlFor="donation-to" className="mb-1.5 block text-sm font-semibold text-[#1F2937]">
            To date
          </label>
          <input
            id="donation-to"
            type="date"
            value={to}
            onChange={(event) => setTo(event.target.value)}
            className="w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-2.5 text-[#1F2937] focus:border-[#2F4A2A] focus:outline-none focus:ring-2 focus:ring-[#EAF2E6]"
          />
        </div>
        <div>
          <label htmlFor="donation-campaign" className="mb-1.5 block text-sm font-semibold text-[#1F2937]">
            Campaign
          </label>
          <select
            id="donation-campaign"
            value={campaignId}
            onChange={(event) => setCampaignId(event.target.value)}
            className="w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-2.5 text-[#1F2937] focus:border-[#2F4A2A] focus:outline-none focus:ring-2 focus:ring-[#EAF2E6]"
          >
            <option value="">All campaigns</option>
            {campaigns.map((campaign) => (
              <option key={campaign.id} value={campaign.id}>{campaign.title}</option>
            ))}
            <option value="general">General donations</option>
          </select>
        </div>
        <div>
          <label htmlFor="donation-status" className="mb-1.5 block text-sm font-semibold text-[#1F2937]">
            Status
          </label>
          <select
            id="donation-status"
            value={status}
            onChange={(event) => setStatus(event.target.value)}
            className="w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-2.5 text-[#1F2937] focus:border-[#2F4A2A] focus:outline-none focus:ring-2 focus:ring-[#EAF2E6]"
          >
            <option value="all">All statuses</option>
            <option value="success">Successful</option>
            <option value="pending">Pending</option>
            <option value="voided">Voided</option>
            <option value="abandoned">Abandoned</option>
          </select>
        </div>
      </div>

      {actionError ? (
        <p role="alert" className="mb-4 rounded-lg border border-[#E85D75]/30 bg-[#E85D75]/10 px-4 py-3 text-sm text-[#7F1D1D]">
          {actionError}
        </p>
      ) : null}

      {donations.length === 0 ? (
        <div className="rounded-2xl border border-[#E5E7EB] bg-white p-8 text-center">
          <p className="font-semibold text-[#1F2937]">No donations yet</p>
          <p className="mt-2 text-sm text-[#1F2937]/70">
            Online donations will appear here.
          </p>
        </div>
      ) : filteredDonations.length === 0 ? (
        <p className="rounded-xl border border-[#E5E7EB] bg-white p-6 text-center text-[#1F2937]/75">
          No donations match your search.
        </p>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[#E5E7EB] bg-white">
          <table className="w-full min-w-[1250px] border-collapse text-left">
            <thead className="bg-[#F9FAFB] text-sm text-[#1F2937]">
              <tr>
                <th scope="col" className="px-5 py-3 font-semibold">Date</th>
                <th scope="col" className="px-5 py-3 font-semibold">Reference</th>
                <th scope="col" className="px-5 py-3 font-semibold">Donor</th>
                <th scope="col" className="px-5 py-3 font-semibold">Campaign</th>
                <th scope="col" className="px-5 py-3 font-semibold">Amount</th>
                <th scope="col" className="px-5 py-3 font-semibold">Status</th>
                {canManage ? <th scope="col" className="px-5 py-3 font-semibold">Admin actions</th> : null}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E7EB]">
              {filteredDonations.map((donation) => (
                <tr key={donation.id}>
                  <td className="whitespace-nowrap px-5 py-4 text-sm text-[#1F2937]/75">
                    {formatDonationDateInLagos(donation.paid_at ?? donation.created_at)}
                  </td>
                  <td className="max-w-56 break-all px-5 py-4 text-sm font-semibold text-[#2F4A2A]">
                    {donation.reference}
                    {donation.is_test ? (
                      <span className="ml-2 inline-flex rounded-full bg-[#FFD93D]/40 px-2 py-0.5 text-xs font-semibold text-[#1F2937]">
                        Test
                      </span>
                    ) : null}
                  </td>
                  <td className="px-5 py-4">
                    <p className="font-semibold text-[#1F2937]">
                      {donation.donor_name ?? "Anonymous"}
                    </p>
                    <p className="mt-1 text-sm text-[#1F2937]/70">
                      {donation.donor_email}
                    </p>
                  </td>
                  <td className="px-5 py-4 text-sm text-[#1F2937]/80">
                    {donation.campaign_title ?? "General donation"}
                  </td>
                  <td className="whitespace-nowrap px-5 py-4 text-sm text-[#1F2937]/80">
                    {formatAmount(donation.amount, donation.currency)}
                  </td>
                  <td className="px-5 py-4">
                    <span
                      title={donation.void_reason ?? undefined}
                      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                        donation.status === "success"
                          ? "bg-[#EAF2E6] text-[#2F4A2A]"
                          : donation.status === "voided"
                            ? "bg-[#FEE2E2] text-[#991B1B]"
                            : "bg-[#E5E7EB] text-[#1F2937]"
                      }`}
                    >
                      {donation.status}
                    </span>
                    {donation.void_reason ? (
                      <p className="mt-1 max-w-48 text-xs text-[#1F2937]/70">
                        {donation.void_reason}
                      </p>
                    ) : null}
                  </td>
                  {canManage ? (
                    <td className="px-5 py-4">
                      <div className="flex flex-wrap gap-2">
                        <a
                          href={`/api/admin/donations/${encodeURIComponent(donation.id)}/receipt`}
                          className="rounded-lg border border-[#2F4A2A] px-3 py-2 text-sm font-semibold text-[#2F4A2A] hover:bg-[#EAF2E6]"
                        >
                          Download Receipt
                        </a>
                        {donation.status === "success" ? (
                          <button
                            type="button"
                            disabled={actionPending}
                            onClick={() => {
                              setVoidTarget(donation);
                              setVoidReason("");
                              setActionError("");
                            }}
                            className="rounded-lg border border-[#B45309] px-3 py-2 text-sm font-semibold text-[#92400E] hover:bg-[#FEF3C7] disabled:opacity-60"
                          >
                            Void
                          </button>
                        ) : null}
                        {donation.is_test ? (
                          <button
                            type="button"
                            disabled={actionPending}
                            onClick={() => void deleteTestDonation(donation)}
                            className="rounded-lg border border-[#991B1B] px-3 py-2 text-sm font-semibold text-[#991B1B] hover:bg-[#FEE2E2] disabled:opacity-60"
                          >
                            Delete test
                          </button>
                        ) : null}
                      </div>
                    </td>
                  ) : null}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {voidTarget ? (
        <div
          className="fixed inset-0 z-[110] flex items-center justify-center bg-[#172515]/65 px-4 py-6"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !actionPending) {
              setVoidTarget(null);
            }
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="void-donation-title"
            className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl"
          >
            <h2 id="void-donation-title" className="text-xl font-bold text-[#2F4A2A]">
              Void successful donation
            </h2>
            <p className="mt-2 text-sm text-[#475569]">
              This keeps the donation for audit, excludes it from totals, and records the reason.
            </p>
            <form className="mt-5 space-y-4" onSubmit={(event) => void submitVoid(event)}>
              <label className="block text-sm font-semibold text-[#1F2937]" htmlFor="void-reason">
                Required reason
                <textarea
                  id="void-reason"
                  required
                  minLength={5}
                  maxLength={1000}
                  value={voidReason}
                  onChange={(event) => setVoidReason(event.target.value)}
                  rows={4}
                  className="mt-2 w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-2.5 font-normal text-[#1F2937] focus:border-[#2F4A2A] focus:outline-none focus:ring-2 focus:ring-[#EAF2E6]"
                />
              </label>
              {actionError ? <p role="alert" className="text-sm text-[#991B1B]">{actionError}</p> : null}
              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  disabled={actionPending}
                  onClick={() => setVoidTarget(null)}
                  className="rounded-lg border border-[#E5E7EB] px-4 py-2.5 text-sm font-semibold text-[#1F2937]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionPending || voidReason.trim().length < 5}
                  className="rounded-lg bg-[#2F4A2A] px-4 py-2.5 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {actionPending ? "Voiding..." : "Confirm void"}
                </button>
              </div>
            </form>
          </section>
        </div>
      ) : null}
    </section>
  );
}

function formatAmount(amount: number, currency: string) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(amount);
}

async function ensureApiSuccess(response: Response, fallback: string) {
  if (response.ok) return;

  let errorMessage = fallback;
  try {
    const body = (await response.json()) as { error?: unknown };
    if (typeof body.error === "string") errorMessage = body.error;
  } catch {
    errorMessage = fallback;
  }
  throw new Error(errorMessage);
}
