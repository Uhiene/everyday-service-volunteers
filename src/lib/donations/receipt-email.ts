import "server-only";

import { Resend } from "resend";
import { createDonationReceiptPdf } from "@/lib/donations/admin-pdf";

type DonationCurrency = "NGN" | "USD";

export async function sendDonationReceipt({
  amount,
  campaignTitle,
  currency,
  donorEmail,
  donorName,
  paidAt,
  reference,
}: {
  amount: number;
  campaignTitle: string | null;
  currency: DonationCurrency;
  donorEmail: string | null;
  donorName: string | null;
  paidAt: string;
  reference: string;
}) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return false;

  const from = process.env.RESEND_FROM_EMAIL;
  if (!from) {
    throw new Error("RESEND_FROM_EMAIL is required when receipt emails are enabled.");
  }
  if (!donorEmail) {
    throw new Error("A donor email address is required to send a receipt.");
  }

  const resend = new Resend(apiKey);
  const formattedAmount = new Intl.NumberFormat(
    currency === "NGN" ? "en-NG" : "en-US",
    { style: "currency", currency, maximumFractionDigits: 2 },
  ).format(amount);
  const paidDate = new Date(paidAt);
  const dateLabel = new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Africa/Lagos",
  }).format(paidDate);
  const timeLabel = new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone: "Africa/Lagos",
  })
    .format(paidDate)
    .replace(/\s/g, "")
    .toLowerCase();
  const formattedDate = `${dateLabel}, ${timeLabel}`;
  const campaign = campaignTitle ?? "General donation";
  const donor = donorName?.trim() || "Anonymous";
  const escapedDonor = escapeHtml(donor);
  const escapedEmail = escapeHtml(donorEmail);
  const escapedCampaign = escapeHtml(campaign);
  const escapedAmount = escapeHtml(formattedAmount);
  const escapedDate = escapeHtml(formattedDate);
  const escapedReference = escapeHtml(reference);
  const receiptPdf = await createDonationReceiptPdf({
    amount,
    currency,
    donor_name: donor,
    donor_email: donorEmail,
    campaign_title: campaign,
    status: "success",
    paid_at: paidAt,
    created_at: paidAt,
    reference,
  });

  const { error } = await resend.emails.send({
    from,
    to: donorEmail,
    subject: "Donation Receipt - Everyday Service Volunteers",
    text: [
      "Everyday Service Volunteers",
      "Donation Receipt",
      "",
      "Thank you for donating to this cause 💛",
      "",
      `Donor: ${donor}`,
      `Email: ${donorEmail}`,
      `Campaign: ${campaign}`,
      `Amount: ${formattedAmount}`,
      `Date: ${formattedDate}`,
      `Reference: ${reference}`,
      "Status: Successful",
      "",
      "esvvolunteers.org",
    ].join("\n"),
    html: `<div style="margin:0;background:#F7F8F5;padding:32px 16px;font-family:Arial,sans-serif;color:#1F2937;line-height:1.6"><div style="max-width:560px;margin:0 auto;border:1px solid #E5E7EB;border-radius:20px;background:#fff;padding:32px"><p style="margin:0;color:#2F4A2A;font-size:18px;font-weight:700">Everyday Service Volunteers</p><h1 style="margin:24px 0 8px;color:#2F4A2A;font-size:26px">Donation Receipt</h1><p style="margin:0 0 24px;font-size:17px">Thank you for donating to this cause 💛</p><div style="border-radius:14px;background:#F4F7F1;padding:20px"><p style="margin:0 0 10px"><strong>Donor:</strong> ${escapedDonor}</p><p style="margin:0 0 10px"><strong>Email:</strong> ${escapedEmail}</p><p style="margin:0 0 10px"><strong>Campaign:</strong> ${escapedCampaign}</p><p style="margin:0 0 10px"><strong>Amount:</strong> ${escapedAmount}</p><p style="margin:0 0 10px"><strong>Date:</strong> ${escapedDate}</p><p style="margin:0 0 10px"><strong>Reference:</strong> ${escapedReference}</p><p style="margin:0"><strong>Status:</strong> Successful</p></div><p style="margin:24px 0 0;color:#2F4A2A;font-size:14px">esvvolunteers.org</p></div></div>`,
    attachments: [
      {
        filename: `ESV-Receipt-${reference}.pdf`,
        content: receiptPdf.toString("base64"),
      },
    ],
  });

  if (error) {
    throw new Error(`Resend could not send the donation receipt: ${error.message}`);
  }

  return true;
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };
    return entities[character] ?? character;
  });
}
