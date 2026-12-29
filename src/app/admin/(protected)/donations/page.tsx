import { Suspense } from "react";
import { io } from "next/cache";
import AdminPageLoading from "@/components/admin/AdminPageLoading";
import { requireFinanceAccess } from "@/lib/admin/finance-access";
import DonationsList from "./DonationsList";
import type { AdminDonation, AdminDonationCampaign } from "./types";

export default function AdminDonationsPage() {
  return (
    <Suspense fallback={<AdminPageLoading />}>
      <AdminDonationsContent />
    </Suspense>
  );
}

async function AdminDonationsContent() {
  await io();
  const { supabase, role } = await requireFinanceAccess();
  const campaignsResult = await supabase.from("campaigns").select("id, title");
  if (campaignsResult.error) {
    console.error("Unable to load donation campaign names", campaignsResult.error);
    throw new Error("Unable to load donation campaign names.", {
      cause: campaignsResult.error,
    });
  }

  const campaignTitles = new Map(
    (campaignsResult.data ?? []).map((campaign) => [
      campaign.id,
      campaign.title,
    ]),
  );
  const donations: AdminDonation[] = [];
  const pageSize = 1000;
  let offset = 0;
  while (true) {
    const { data, error } = await supabase
      .from("donations")
      .select(
        "id, reference, amount, currency, donor_name, donor_email, campaign_id, status, paid_at, created_at, is_test, voided_by, voided_at, void_reason",
      )
      .order("created_at", { ascending: false })
      .range(offset, offset + pageSize - 1);

    if (error) {
      console.error("Unable to load donations", error);
      if (isDonationToolsMigrationMissing(error)) {
        return (
          <div
            role="alert"
            className="rounded-2xl border border-[#E5A000]/40 bg-[#FFF8E6] p-6 text-[#1F2937]"
          >
            <h1 className="text-xl font-bold text-[#2F4A2A]">
              Donation tools need a database update
            </h1>
            <p className="mt-2 text-sm leading-6">
              Apply{" "}
              <code className="rounded bg-white px-1.5 py-0.5">
                supabase/migrations/20261229194500_admin_donation_tools.sql
              </code>{" "}
              to Supabase, then reload this page.
            </p>
          </div>
        );
      }
      throw new Error("Unable to load donations.", { cause: error });
    }

    if (data === null) {
      throw new Error("The donations query returned no data.");
    }

    donations.push(
      ...data.map((row) => ({
        id: row.id,
        reference: row.reference,
        amount: Number(row.amount),
        currency: row.currency,
        donor_name: row.donor_name,
        donor_email: row.donor_email,
        campaign_id: row.campaign_id,
        campaign_title: row.campaign_id
          ? (campaignTitles.get(row.campaign_id) ?? null)
          : null,
        status: row.status,
        paid_at: row.paid_at,
        created_at: row.created_at,
        is_test: row.is_test,
        voided_by: row.voided_by,
        voided_at: row.voided_at,
        void_reason: row.void_reason,
      })),
    );

    if (data.length < pageSize) break;
    offset += pageSize;
  }

  const campaigns: AdminDonationCampaign[] = campaignsResult.data ?? [];
  return (
    <DonationsList
      donations={donations}
      campaigns={campaigns}
      canManage={role === "admin"}
    />
  );
}

function isDonationToolsMigrationMissing(error: {
  code?: string;
  message?: string;
}) {
  return (
    error.code === "42703" &&
    /column donations\.(?:is_test|voided_by|voided_at|void_reason|paid_at) does not exist/i.test(
      error.message ?? "",
    )
  );
}
