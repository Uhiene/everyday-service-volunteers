import "server-only";

import { createHmac, randomUUID, timingSafeEqual } from "node:crypto";
import { Buffer } from "node:buffer";
import { sendDonationReceipt } from "@/lib/donations/receipt-email";
import { createServiceRoleClient } from "@/lib/supabase/admin";

export type DonationCurrency = "NGN" | "USD";

export type PaystackTransaction = {
  status: string;
  reference: string;
  amount: number;
  currency: string;
  paid_at: string | null;
  fees?: number | null;
  customer?: {
    email?: string | null;
  } | null;
};

type PaystackApiResponse<T> = {
  status: boolean;
  message: string;
  data?: T;
};

type FinalisedDonationResult = {
  alreadyProcessed: boolean;
  amount: number;
  campaignTitle: string | null;
  campaignCompleted: boolean;
  currency: DonationCurrency;
  reference: string;
};

function isFinalisedDonationResult(
  value: unknown,
): value is FinalisedDonationResult {
  if (!value || typeof value !== "object") return false;
  const result = value as Record<string, unknown>;

  return (
    typeof result.alreadyProcessed === "boolean" &&
    typeof result.amount === "number" &&
    (typeof result.campaignTitle === "string" ||
      result.campaignTitle === null) &&
    typeof result.campaignCompleted === "boolean" &&
    (result.currency === "NGN" || result.currency === "USD") &&
    typeof result.reference === "string"
  );
}

export function createDonationReference() {
  return `ESV-${Date.now()}-${randomUUID().replaceAll("-", "")}`;
}

export function getPaystackSecretKey() {
  const secretKey = process.env.PAYSTACK_SECRET_KEY;
  if (!secretKey || !secretKey.startsWith("sk_test_")) {
    throw new Error("A Paystack test secret key is required.");
  }

  return secretKey;
}

export function isValidDonationReference(reference: unknown): reference is string {
  return (
    typeof reference === "string" &&
    /^ESV-\d{13}-(?:[a-f0-9]{12}|[a-f0-9]{32})$/i.test(reference)
  );
}

export function verifyPaystackWebhookSignature(
  rawBody: string,
  signature: string | null,
  secretKey: string,
) {
  if (!signature || !/^[a-f0-9]{128}$/i.test(signature)) {
    return false;
  }

  const expected = createHmac("sha512", secretKey).update(rawBody).digest();
  const provided = Buffer.from(signature, "hex");

  return (
    expected.length === provided.length &&
    timingSafeEqual(expected, provided)
  );
}

export async function verifyPaystackTransaction(reference: string) {
  const secretKey = getPaystackSecretKey();
  const response = await fetch(
    `https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`,
    {
      headers: { Authorization: `Bearer ${secretKey}` },
      cache: "no-store",
    },
  );

  let payload: PaystackApiResponse<PaystackTransaction>;
  try {
    payload = (await response.json()) as PaystackApiResponse<PaystackTransaction>;
  } catch {
    throw new Error("Paystack returned an unreadable verification response.");
  }

  if (!response.ok || !payload.status || !payload.data) {
    throw new Error(payload.message || "Paystack could not verify this payment.");
  }

  return payload.data;
}

export async function finaliseSuccessfulDonation(
  transaction: PaystackTransaction,
) {
  if (
    transaction.status !== "success" ||
    !isValidDonationReference(transaction.reference)
  ) {
    throw new Error("Paystack has not confirmed a successful donation.");
  }

  const supabase = createServiceRoleClient();
  const { data: donation, error: donationError } = await supabase
    .from("donations")
    .select(
      "id, reference, amount, currency, donor_name, donor_email, campaign_id, is_anonymous, status",
    )
    .eq("reference", transaction.reference)
    .maybeSingle();

  if (donationError) {
    console.error("Unable to load donation for Paystack verification", donationError);
    throw new Error("Unable to load the pending donation record.");
  }

  if (!donation) {
    throw new Error("No donation record matches this Paystack reference.");
  }

  const donationAmount = Number(donation.amount);
  const expectedMinorAmount = Math.round(donationAmount * 100);
  const paidEmail = transaction.customer?.email?.trim().toLowerCase();
  const storedEmail = typeof donation.donor_email === "string"
    ? donation.donor_email.trim().toLowerCase()
    : "";

  if (
    transaction.reference !== donation.reference ||
    transaction.currency !== donation.currency ||
    transaction.amount !== expectedMinorAmount ||
    (paidEmail && storedEmail && paidEmail !== storedEmail)
  ) {
    throw new Error(
      "The verified Paystack payment does not match the stored donation.",
    );
  }

  const fee =
    typeof transaction.fees === "number" && Number.isFinite(transaction.fees)
      ? transaction.fees / 100
      : null;
  const netAmount =
    fee === null ? null : Math.max(donationAmount - fee, 0);
  const paidAt = transaction.paid_at ?? new Date().toISOString();
  const { data, error: finaliseError } = await supabase.rpc(
    "finalise_successful_donation",
    {
      p_reference: transaction.reference,
      p_paid_at: paidAt,
      p_fee: fee,
      p_net_amount: netAmount,
    },
  );

  if (finaliseError) {
    console.error("Unable to atomically finalise verified donation", finaliseError);
    throw new Error("Unable to update the verified donation and campaign total.");
  }

  if (!isFinalisedDonationResult(data)) {
    throw new Error("Donation finalisation returned an invalid result.");
  }

  if (donation.currency === "USD") {
    console.info("Verified USD donation requires manual conversion", {
      reference: donation.reference,
      amount: donationAmount,
    });
  }

  if (!data.alreadyProcessed) {
    try {
      await sendDonationReceipt({
        amount: donationAmount,
        campaignTitle: data.campaignTitle,
        currency: donation.currency as DonationCurrency,
        donorEmail: donation.donor_email,
        donorName: donation.donor_name,
        paidAt,
        reference: donation.reference,
      });
    } catch (error) {
      console.error("Unable to send donation receipt email", {
        reference: donation.reference,
        error,
      });
    }
  }

  if (donation.currency === "NGN") {
    await ensureFinanceEntry(supabase, donation, paidAt, fee, netAmount);
  }

  return data;
}

async function ensureFinanceEntry(
  supabase: ReturnType<typeof createServiceRoleClient>,
  donation: {
    reference: string;
    amount: number;
    campaign_id: string | null;
  },
  paidAt: string,
  fee: number | null,
  netAmount: number | null,
) {
  const { data: existingFinanceEntry, error: financeLookupError } =
    await supabase
      .from("finance_transactions")
      .select("id")
      .eq("reference", donation.reference)
      .limit(1)
      .maybeSingle();

  if (financeLookupError) {
    console.error(
      "Unable to check finance ledger for donation reference",
      financeLookupError,
    );
    throw new Error(
      "Payment is verified, but the finance ledger could not be checked.",
    );
  }

  if (existingFinanceEntry) return;

  const feeDescription =
    fee === null
      ? "Paystack fee not returned by gateway."
      : `Gross ${formatCurrency(donation.amount, "NGN")}; fee ${formatCurrency(fee, "NGN")}; net ${formatCurrency(netAmount ?? donation.amount, "NGN")}.`;
  const { error } = await supabase.from("finance_transactions").insert({
    transaction_type: "in",
    amount: donation.amount,
    currency: "NGN",
    category: "Donation",
    description: `Paystack donation. ${feeDescription}`,
    transaction_date: paidAt.slice(0, 10),
    payment_method: "paystack",
    reference: donation.reference,
    campaign_id: donation.campaign_id,
    receipt_url: null,
    created_by: null,
  });

  if (error) {
    console.error("Unable to add Paystack donation to finance ledger", error);
    throw new Error(
      "Payment is verified, but the finance ledger entry could not be saved.",
    );
  }
}

function formatCurrency(amount: number, currency: DonationCurrency) {
  return new Intl.NumberFormat(currency === "NGN" ? "en-NG" : "en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(amount);
}
