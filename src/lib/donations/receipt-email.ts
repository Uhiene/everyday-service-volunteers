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
  const paymentMethod = "Paystack";
  const rows: [string, string][] = [
    ["Donor name", donor],
    ["Donor email", donorEmail],
    ["Amount", formattedAmount],
    ["Campaign", campaign],
    ["Date", formattedDate],
    ["Reference", reference],
    ["Payment method", paymentMethod],
  ];
  const rowsHtml = rows
    .map(
      ([label, value]) =>
        `<tr><th align="left" style="width:38%;padding:13px 14px;border-bottom:1px solid #E5E7EB;color:#2F4A2A;font-size:14px">${escapeHtml(label)}</th><td style="padding:13px 14px;border-bottom:1px solid #E5E7EB;color:#1F2937;font-size:14px;overflow-wrap:anywhere">${escapeHtml(value)}</td></tr>`,
    )
    .join("");
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.esvvolunteers.org";
  const logoUrl = new URL("/esv_logo_180x180.png", siteUrl).toString();
  const receiptPdf = await createDonationReceiptPdf({
    amount,
    currency,
    donor_name: donor,
    donor_email: donorEmail,
    campaign_title: campaign,
    payment_method: paymentMethod,
    status: "success",
    paid_at: paidAt,
    created_at: paidAt,
    reference,
  });

  const { error } = await resend.emails.send({
    from,
    to: donorEmail,
    subject: "Official Donation Receipt - Everyday Service Volunteers",
    text: [
      "Everyday Service Volunteers",
      "Serving Humanity Every Day",
      "",
      "Official Donation Receipt",
      "",
      `Dear ${donor}, thank you for your generosity and for supporting our work.`,
      "",
      `Donor name: ${donor}`,
      `Donor email: ${donorEmail}`,
      `Amount: ${formattedAmount}`,
      `Campaign: ${campaign}`,
      `Date: ${formattedDate}`,
      `Reference: ${reference}`,
      `Payment method: ${paymentMethod}`,
      "",
      "A PDF copy of your receipt is attached.",
      "",
      "With gratitude,",
      "Princess Uhiene",
      "Chairman",
      "Everyday Service Volunteers",
      "",
      "13 Chidi H. Amechi Street, Iwofe, Obio/Akpor,",
      "Port Harcourt, Rivers State, Nigeria",
      "info@esvvolunteers.org",
      "www.esvvolunteers.org",
    ].join("\n"),
    html: `
      <div style="margin:0;background:#F4F7F1;padding:32px 16px;font-family:Arial,sans-serif;color:#1F2937;line-height:1.6">
        <div style="max-width:620px;margin:0 auto;overflow:hidden;border:1px solid #E5E7EB;border-radius:18px;background:#FFFFFF">
          <div style="height:5px;background:#2F4A2A"></div>
          <div style="padding:32px">
            <table role="presentation" cellpadding="0" cellspacing="0" style="border-collapse:collapse">
              <tbody>
                <tr>
                  <td style="padding-right:16px;vertical-align:middle">
                    <img src="${escapeHtml(logoUrl)}" width="64" height="64" alt="Everyday Service Volunteers logo" style="display:block;width:64px;height:64px;object-fit:contain">
                  </td>
                  <td style="vertical-align:middle">
                    <p style="margin:0;color:#2F4A2A;font-size:19px;font-weight:700">Everyday Service Volunteers</p>
                    <p style="margin:4px 0 0;color:#64748B;font-size:13px">Serving Humanity Every Day</p>
                  </td>
                </tr>
              </tbody>
            </table>
            <div style="height:4px;margin:26px 0 22px;background:#FFD93D"></div>
            <h1 style="margin:0;color:#2F4A2A;font-size:26px;line-height:1.25">Official Donation Receipt</h1>
            <p style="margin:14px 0 22px;font-size:15px">Dear ${escapeHtml(donor)}, thank you for your generosity and for supporting our work. We are grateful for your contribution.</p>
            <table role="table" aria-label="Donation receipt details" cellpadding="0" cellspacing="0" style="width:100%;border:1px solid #E5E7EB;border-collapse:collapse;background:#FFFFFF">
              <tbody>${rowsHtml}</tbody>
            </table>
            <p style="margin:18px 0 0;color:#64748B;font-size:13px">A PDF copy of this receipt is attached for your records.</p>
            <p style="margin:25px 0 0;color:#1F2937;font-size:14px">With gratitude,</p>
            <p style="margin:8px 0 0;color:#2F4A2A;font-size:15px;font-weight:700">Princess Uhiene</p>
            <p style="margin:0;color:#475569;font-size:13px">Chairman<br>Everyday Service Volunteers</p>
          </div>
          <div style="border-top:1px solid #E5E7EB;background:#FAFBF9;padding:20px 32px;color:#475569;font-size:12px;line-height:1.8">
            <p style="margin:0">13 Chidi H. Amechi Street, Iwofe, Obio/Akpor,<br>Port Harcourt, Rivers State, Nigeria</p>
            <p style="margin:8px 0 0">
              <a href="mailto:info@esvvolunteers.org" style="color:#2F4A2A;text-decoration:none">info@esvvolunteers.org</a><br>
              <a href="https://www.esvvolunteers.org" style="color:#2F4A2A;text-decoration:none">www.esvvolunteers.org</a>
            </p>
          </div>
        </div>
      </div>
    `,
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
