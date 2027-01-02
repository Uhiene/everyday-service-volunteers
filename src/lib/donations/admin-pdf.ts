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
> & {
  payment_method?: string | null;
};

export async function createDonationReceiptPdf(donation: DonationReceiptData) {
  const doc = await createBrandedDocument({ watermark: true });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(100, 116, 139);
  doc.text("Serving Humanity Every Day", 112, 62);

  drawAccentLine(doc, 91, pageWidth);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(22);
  doc.setTextColor(47, 74, 42);
  doc.text("Official Donation Receipt", 40, 132);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(71, 85, 105);
  doc.text("Thank you for your generosity and for supporting our work.", 40, 154);

  const rows: [string, string][] = [
    ["Donor name", donation.donor_name?.trim() || "Anonymous"],
    ["Donor email", donation.donor_email],
    ["Amount", formatAmount(donation.amount, donation.currency)],
    ["Campaign", donation.campaign_title ?? "General donation"],
    ["Date", formatDonationDateInLagos(donation.paid_at ?? donation.created_at)],
    ["Reference", donation.reference],
    ["Payment method", donation.payment_method?.trim() || "Paystack"],
  ];

  autoTable(doc, {
    body: rows,
    startY: 180,
    theme: "plain",
    styles: {
      font: "helvetica",
      fontSize: 10,
      cellPadding: { top: 10, right: 12, bottom: 10, left: 12 },
      textColor: [31, 41, 55],
      lineColor: [229, 231, 235],
      lineWidth: 0.35,
    },
    columnStyles: {
      0: { fontStyle: "bold", cellWidth: 125, textColor: [47, 74, 42] },
      1: { cellWidth: "auto" },
    },
    alternateRowStyles: { fillColor: [248, 250, 247] },
    margin: { left: 40, right: 40 },
  });

  const finalY = (doc as jsPDF & { lastAutoTable?: { finalY: number } })
    .lastAutoTable?.finalY ?? 400;
  let signOffY = finalY + 32;
  if (signOffY + 76 > pageHeight - 112) {
    doc.addPage();
    signOffY = 56;
  }

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(71, 85, 105);
  doc.text("With gratitude,", 40, signOffY);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.setTextColor(47, 74, 42);
  doc.text("Princess Uhiene", 40, signOffY + 20);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(71, 85, 105);
  doc.text("Chairman", 40, signOffY + 36);
  doc.text("Everyday Service Volunteers", 40, signOffY + 51);

  const footerLineY = pageHeight - 91;
  drawAccentLine(doc, footerLineY, pageWidth);
  doc.setFontSize(8);
  doc.setTextColor(71, 85, 105);
  doc.text(
    "13 Chidi H. Amechi Street, Iwofe, Obio/Akpor, Port Harcourt, Rivers State, Nigeria",
    pageWidth / 2,
    footerLineY + 18,
    { align: "center" },
  );
  doc.text(
    "info@esvvolunteers.org  |  www.esvvolunteers.org",
    pageWidth / 2,
    footerLineY + 33,
    { align: "center" },
  );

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

async function createBrandedDocument({
  watermark = false,
}: {
  watermark?: boolean;
} = {}) {
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const logo = await readFile(
    join(process.cwd(), "public", "esv_logo_180x180.png"),
    "base64",
  );
  doc.addImage(`data:image/png;base64,${logo}`, "PNG", 40, 32, 54, 54);
  if (watermark) {
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const watermarkSize = 190;
    doc.setGState(doc.GState({ opacity: 0.07 }));
    doc.addImage(
      `data:image/png;base64,${logo}`,
      "PNG",
      (pageWidth - watermarkSize) / 2,
      (pageHeight - watermarkSize) / 2,
      watermarkSize,
      watermarkSize,
    );
    doc.setGState(doc.GState({ opacity: 1 }));
  }
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.setTextColor(47, 74, 42);
  doc.text("Everyday Service Volunteers", 112, 42);
  return doc;
}

function drawAccentLine(doc: jsPDF, y: number, pageWidth: number) {
  const accentColors = [
    [47, 74, 42],
    [123, 160, 91],
    [232, 93, 117],
    [255, 217, 61],
  ] as const;
  const accentWidth = (pageWidth - 80) / accentColors.length;
  doc.setLineWidth(3);
  accentColors.forEach((color, index) => {
    doc.setDrawColor(color[0], color[1], color[2]);
    doc.line(40 + accentWidth * index, y, 40 + accentWidth * (index + 1), y);
  });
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
