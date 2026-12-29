import "server-only";

import { readFile } from "node:fs/promises";
import { join } from "node:path";
import autoTable from "jspdf-autotable";
import { jsPDF } from "jspdf";
import type { AdminDonationRecord } from "./admin-tools";
import { formatDonationDateInLagos } from "./admin-tools";

export type DonationReceiptData = Pick<
  AdminDonationRecord,
  | "amount"
  | "currency"
  | "donor_name"
  | "donor_email"
  | "campaign_title"
  | "status"
  | "paid_at"
  | "created_at"
  | "reference"
>;

export async function createDonationReceiptPdf(donation: DonationReceiptData) {
  const doc = await createBrandedDocument();
  const pageWidth = doc.internal.pageSize.getWidth();

  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.setTextColor(47, 74, 42);
  doc.text("Donation Receipt", 112, 58);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(11);
  doc.setTextColor(51, 65, 85);
  doc.text("Thank you for donating to this cause", 112, 78);

  const rows = [
    ["Donor", donation.donor_name?.trim() || "Anonymous"],
    ["Email", donation.donor_email],
    ["Campaign", donation.campaign_title ?? "General donation"],
    ["Amount", formatAmount(donation.amount, donation.currency)],
    ["Date", formatDonationDateInLagos(donation.paid_at ?? donation.created_at)],
    ["Reference", donation.reference],
    ["Status", formatStatus(donation.status)],
  ];

  autoTable(doc, {
    body: rows,
    startY: 105,
    theme: "plain",
    styles: { font: "helvetica", fontSize: 10, cellPadding: 8, textColor: [31, 41, 55] },
    columnStyles: {
      0: { fontStyle: "bold", cellWidth: 105, textColor: [47, 74, 42] },
      1: { cellWidth: "auto" },
    },
    alternateRowStyles: { fillColor: [244, 247, 241] },
    margin: { left: 40, right: 40 },
  });

  const finalY = (doc as jsPDF & { lastAutoTable?: { finalY: number } })
    .lastAutoTable?.finalY ?? 300;
  doc.setFontSize(9);
  doc.setTextColor(71, 85, 105);
  doc.text(verificationNote(donation.status), 40, finalY + 28, {
    maxWidth: pageWidth - 80,
  });
  doc.setTextColor(47, 74, 42);
  doc.text("esvvolunteers.org", 40, finalY + 54);

  return Buffer.from(doc.output("arraybuffer"));
}

export async function createDonationsExportPdf(
  donations: AdminDonationRecord[],
  dateRange: string,
) {
  const doc = await createBrandedDocument();
  const pageWidth = doc.internal.pageSize.getWidth();
  const successfulTotals = new Map<string, number>();

  for (const donation of donations) {
    if (donation.status !== "success") continue;
    successfulTotals.set(
      donation.currency,
      (successfulTotals.get(donation.currency) ?? 0) + donation.amount,
    );
  }

  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.setTextColor(47, 74, 42);
  doc.text("Donation Report", 112, 58);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(51, 65, 85);
  doc.text(`Date range: ${dateRange}`, 40, 100);
  const totalsText = [...successfulTotals.entries()]
    .map(([currency, total]) => formatAmount(total, currency))
    .join(" | ");
  doc.text(`Total successful amount: ${totalsText || formatAmount(0, "NGN")}`, 40, 118);

  autoTable(doc, {
    head: [[
      "Donor",
      "Email",
      "Campaign",
      "Amount",
      "Reference",
      "Status",
      "Date",
    ]],
    body: donations.map((donation) => [
      donation.donor_name?.trim() || "Anonymous",
      donation.donor_email,
      donation.campaign_title ?? "General donation",
      formatAmount(donation.amount, donation.currency),
      donation.reference,
      formatStatus(donation.status),
      formatDonationDateInLagos(donation.paid_at ?? donation.created_at),
    ]),
    startY: 138,
    theme: "grid",
    styles: { font: "helvetica", fontSize: 7, cellPadding: 4, overflow: "linebreak" },
    headStyles: { fillColor: [47, 74, 42], textColor: [255, 255, 255] },
    alternateRowStyles: { fillColor: [244, 247, 241] },
    margin: { left: 28, right: 28 },
    didDrawPage: () => {
      const pageHeight = doc.internal.pageSize.getHeight();
      doc.setFontSize(8);
      doc.setTextColor(100, 116, 139);
      doc.text(
        `Everyday Service Volunteers | Page ${doc.getNumberOfPages()}`,
        pageWidth / 2,
        pageHeight - 18,
        { align: "center" },
      );
    },
  });

  return Buffer.from(doc.output("arraybuffer"));
}

async function createBrandedDocument() {
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const logo = await readFile(
    join(process.cwd(), "public", "esv_logo_180x180.png"),
    "base64",
  );
  doc.addImage(`data:image/png;base64,${logo}`, "PNG", 40, 32, 54, 54);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.setTextColor(47, 74, 42);
  doc.text("Everyday Service Volunteers", 112, 42);
  return doc;
}

function formatAmount(amount: number, currency: string) {
  if (currency !== "NGN" && currency !== "USD") {
    throw new Error(`Unsupported donation currency: ${currency}`);
  }
  const formattedAmount = new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
  return `${currency} ${formattedAmount}`;
}

function formatStatus(status: string) {
  return status === "success"
    ? "Successful"
    : status.charAt(0).toUpperCase() + status.slice(1);
}

function verificationNote(status: string) {
  if (status === "success") {
    return "Verification note: Paystack confirmed this successful donation.";
  }
  if (status === "voided") {
    return "Verification note: Paystack confirmed payment; ESV later voided this donation.";
  }
  return "Verification note: This donation has not been confirmed as successful.";
}
