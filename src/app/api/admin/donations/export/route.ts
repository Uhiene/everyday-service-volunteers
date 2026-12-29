import { NextResponse } from "next/server";
import { requireAdminApiAccess } from "@/lib/admin/admin-api-access";
import { createDonationsExportPdf } from "@/lib/donations/admin-pdf";
import { createServiceRoleClient } from "@/lib/supabase/admin";
import {
  filterDonationRecords,
  formatDonationDateInLagos,
  type AdminDonationRecord,
  type DonationFilters,
} from "@/lib/donations/admin-tools";

const pageSize = 1000;
const allowedStatuses = new Set([
  "all",
  "pending",
  "success",
  "voided",
  "abandoned",
]);

export async function GET(request: Request) {
  const access = await requireAdminApiAccess();
  if ("response" in access) return access.response;

  const searchParams = new URL(request.url).searchParams;
  const format = searchParams.get("format");
  if (format !== "pdf" && format !== "csv") {
    return NextResponse.json({ error: "Choose CSV or PDF export." }, { status: 400 });
  }

  const filters: DonationFilters = {
    search: searchParams.get("search") ?? "",
    from: searchParams.get("from") ?? "",
    to: searchParams.get("to") ?? "",
    campaignId: searchParams.get("campaignId") ?? "",
    status: searchParams.get("status") ?? "all",
  };
  if (
    (filters.from && !isDate(filters.from)) ||
    (filters.to && !isDate(filters.to)) ||
    !allowedStatuses.has(filters.status)
  ) {
    return NextResponse.json({ error: "Invalid donation export filters." }, { status: 400 });
  }

  try {
    const [campaignsResult, donations] = await Promise.all([
      access.supabase.from("campaigns").select("id, title"),
      loadDonations(access.supabase),
    ]);

    if (campaignsResult.error) {
      console.error("Unable to load donation campaign names for export", campaignsResult.error);
      return NextResponse.json({ error: "Unable to prepare donation export." }, { status: 500 });
    }

    const campaignTitles = new Map(
      (campaignsResult.data ?? []).map((campaign) => [
        campaign.id,
        campaign.title,
      ]),
    );
    const records: AdminDonationRecord[] = donations.map((row) => ({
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
    }));
    const filtered = filterDonationRecords(records, filters);
    const filename = `esv-donations-${new Date().toISOString().slice(0, 10)}.${format}`;

    if (format === "csv") {
      return new Response(createCsv(filtered), {
        headers: {
          "Content-Type": "text/csv; charset=utf-8",
          "Content-Disposition": `attachment; filename="${filename}"`,
        },
      });
    }

    const dateRange = filters.from || filters.to
      ? `${filters.from || "Start"} to ${filters.to || "Present"}`
      : "All dates";
    const pdf = await createDonationsExportPdf(filtered, dateRange);
    return new Response(new Uint8Array(pdf), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${filename}"`,
      },
    });
  } catch (error) {
    console.error("Unable to export donations", error);
    return NextResponse.json({ error: "Unable to export donations." }, { status: 500 });
  }
}

async function loadDonations(
  supabase: ReturnType<typeof createServiceRoleClient>,
) {
  const rows: Array<{
    id: string;
    reference: string;
    amount: number;
    currency: string;
    donor_name: string | null;
    donor_email: string;
    campaign_id: string | null;
    status: string;
    paid_at: string | null;
    created_at: string;
    is_test: boolean;
    voided_by: string | null;
    voided_at: string | null;
    void_reason: string | null;
  }> = [];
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
      throw new Error("Unable to load donations for export.", { cause: error });
    }
    if (data === null) {
      throw new Error("The donations export query returned no data.");
    }

    rows.push(...data);
    if (data.length < pageSize) return rows;
    offset += pageSize;
  }
}

function createCsv(donations: AdminDonationRecord[]) {
  const rows = [
    ["Donor name", "Email", "Campaign", "Amount", "Currency", "Reference", "Status", "Date"],
    ...donations.map((donation) => [
      donation.donor_name?.trim() || "Anonymous",
      donation.donor_email,
      donation.campaign_title ?? "General donation",
      String(donation.amount),
      donation.currency,
      donation.reference,
      donation.status,
      formatDonationDateInLagos(donation.paid_at ?? donation.created_at),
    ]),
  ];

  return `\uFEFF${rows.map((row) => row.map(csvCell).join(",")).join("\r\n")}`;
}

function csvCell(value: string) {
  const safeValue = /^[=+\-@]/.test(value) ? `'${value}` : value;
  return `"${safeValue.replaceAll('"', '""')}"`;
}

function isDate(value: string) {
  return /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    !Number.isNaN(Date.parse(`${value}T00:00:00Z`));
}

