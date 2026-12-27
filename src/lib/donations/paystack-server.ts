import "server-only";

import { createHmac, randomUUID, timingSafeEqual } from "node:crypto";
import { Buffer } from "node:buffer";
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

  const { data: campaign, error: campaignLoadError } = donation.campaign_id
    ? await supabase
        .from("campaigns")
        .select("id, title, raised_amount")
        .eq("id", donation.campaign_id)
        .maybeSingle()
    : { data: null, error: null };

  if (campaignLoadError) {
    console.error("Unable to load donation campaign", campaignLoadError);
    throw new Error("Unable to load the donation campaign.");
  }

  if (donation.campaign_id && !campaign) {
    throw new Error("The campaign linked to this donation could not be found.");
  }

  const fee =
    typeof transaction.fees === "number" && Number.isFinite(transaction.fees)
      ? transaction.fees / 100
      : null;
  const netAmount =
    fee === null ? null : Math.max(donationAmount - fee, 0);
  const paidAt = transaction.paid_at ?? new Date().toISOString();

  if (donation.status === "success") {
    if (donation.currency === "NGN") {
      await ensureFinanceEntry(
        supabase,
        donation,
        paidAt,
        fee,
        netAmount,
      );
    }

    return {
      alreadyProcessed: true,
      amount: donationAmount,
      campaignTitle: campaign?.title ?? null,
      currency: donation.currency as DonationCurrency,
      reference: donation.reference,
    };
  }

  if (donation.status !== "pending") {
    throw new Error("This donation is no longer pending.");
  }

  const statusUpdate = await supabase
    .from("donations")
    .update({
      status: "success",
      paid_at: paidAt,
      fee,
      net_amount: netAmount,
    })
    .eq("id", donation.id)
    .eq("status", "pending")
    .select("id")
    .maybeSingle();

  if (statusUpdate.error?.code === "PGRST204") {
    const basicUpdate = await supabase
      .from("donations")
      .update({ status: "success", paid_at: paidAt })
      .eq("id", donation.id)
      .eq("status", "pending")
      .select("id")
      .maybeSingle();

    if (basicUpdate.error) {
      console.error("Unable to update verified donation status", basicUpdate.error);
      throw new Error("Unable to update the verified donation record.");
    }

    if (!basicUpdate.data) {
      return finaliseAlreadyProcessedDonation(supabase, donation, campaign);
    }
  } else if (statusUpdate.error) {
    console.error("Unable to update verified donation status", statusUpdate.error);
    throw new Error("Unable to update the verified donation record.");
  } else if (!statusUpdate.data) {
    return finaliseAlreadyProcessedDonation(supabase, donation, campaign);
  }

  if (donation.currency === "NGN" && campaign) {
    const nextRaisedAmount = Number(campaign.raised_amount) + donationAmount;
    const { error } = await supabase
      .from("campaigns")
      .update({ raised_amount: nextRaisedAmount })
      .eq("id", campaign.id);

    if (error) {
      console.error("Unable to update campaign raised amount", error);
      throw new Error(
        "Payment is verified, but the campaign total could not be updated.",
      );
    }
  } else if (donation.currency === "USD") {
    console.info("Verified USD donation requires manual conversion", {
      reference: donation.reference,
      amount: donationAmount,
    });
  }

  if (donation.currency === "NGN") {
    await ensureFinanceEntry(supabase, donation, paidAt, fee, netAmount);
  }

  return {
    alreadyProcessed: false,
    amount: donationAmount,
    campaignTitle: campaign?.title ?? null,
    currency: donation.currency as DonationCurrency,
    reference: donation.reference,
  };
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

async function finaliseAlreadyProcessedDonation(
  supabase: ReturnType<typeof createServiceRoleClient>,
  donation: {
    id: string;
    reference: string;
    amount: number;
    currency: string;
    campaign_id: string | null;
    status: string;
  },
  campaign: { id: string; title: string; raised_amount: number } | null,
) {
  const { data: latestDonation, error } = await supabase
    .from("donations")
    .select("id, reference, amount, currency, campaign_id, status")
    .eq("id", donation.id)
    .maybeSingle();

  if (error) {
    console.error("Unable to recheck donation processing status", error);
    throw new Error("Unable to confirm donation processing status.");
  }

  if (!latestDonation || latestDonation.status !== "success") {
    throw new Error("Donation processing is already in progress. Try again shortly.");
  }

  return {
    alreadyProcessed: true,
    amount: Number(latestDonation.amount),
    campaignTitle: campaign?.title ?? null,
    currency: latestDonation.currency as DonationCurrency,
    reference: latestDonation.reference,
  };
}

function formatCurrency(amount: number, currency: DonationCurrency) {
  return new Intl.NumberFormat(currency === "NGN" ? "en-NG" : "en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(amount);
}
