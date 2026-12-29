import { NextResponse } from "next/server";
import {
  createDonationReference,
  getPaystackSecretKey,
  type DonationCurrency,
} from "@/lib/donations/paystack-server";
import { createClient } from "@/lib/supabase/server";

type InitialiseRequest = {
  amount?: unknown;
  currency?: unknown;
  email?: unknown;
  donorName?: unknown;
  isAnonymous?: unknown;
  campaignId?: unknown;
  acceptedDonationPolicy?: unknown;
};

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const uuidPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function POST(request: Request) {
  let body: InitialiseRequest;
  try {
    body = (await request.json()) as InitialiseRequest;
  } catch {
    return NextResponse.json({ error: "Please submit valid donation details." }, { status: 400 });
  }

  if (body.acceptedDonationPolicy !== true) {
    return NextResponse.json(
      { error: "Please agree to the Donation Policy before donating." },
      { status: 400 },
    );
  }

  const amount = typeof body.amount === "number" ? body.amount : Number.NaN;
  const amountInMinorUnits = Math.round(amount * 100);
  const currency = body.currency;
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const donorName =
    typeof body.donorName === "string" ? body.donorName.trim() : "";
  const isAnonymous = body.isAnonymous === true;
  let campaignId: string | null = null;
  if (body.campaignId !== undefined && body.campaignId !== null) {
    if (typeof body.campaignId !== "string") {
      return NextResponse.json(
        { error: "Choose a valid campaign or General / Where most needed." },
        { status: 400 },
      );
    }

    const trimmedCampaignId = body.campaignId.trim();
    if (trimmedCampaignId && !uuidPattern.test(trimmedCampaignId)) {
      return NextResponse.json(
        { error: "The selected campaign has an invalid ID." },
        { status: 400 },
      );
    }

    campaignId = trimmedCampaignId || null;
  }

  if (
    !Number.isFinite(amount) ||
    amount <= 0 ||
    !Number.isSafeInteger(amountInMinorUnits) ||
    Math.abs(amount * 100 - amountInMinorUnits) > 0.000001 ||
    (currency !== "NGN" && currency !== "USD") ||
    !emailPattern.test(email) ||
    (!isAnonymous && donorName.length < 2)
  ) {
    return NextResponse.json(
      { error: "Enter a valid amount, email address and donor name." },
      { status: 400 },
    );
  }

  const minimumAmount = currency === "NGN" ? 100 : 1;
  if (amount < minimumAmount) {
    return NextResponse.json(
      {
        error:
          currency === "NGN"
            ? "The minimum donation is ₦100."
            : "The minimum donation is $1.",
      },
      { status: 400 },
    );
  }

  let secretKey: string;
  try {
    secretKey = getPaystackSecretKey();
  } catch {
    return NextResponse.json(
      { error: "Paystack test payments are not configured on the server." },
      { status: 503 },
    );
  }

  try {
    const supabase = await createClient();
    let campaign:
      | {
          id: string;
          slug: string;
          title: string;
          goal_amount: number;
          raised_amount: number;
        }
      | null = null;

    if (campaignId) {
      const { data, error } = await supabase
        .from("campaigns")
        .select("id, slug, title, goal_amount, raised_amount, status")
        .eq("id", campaignId)
        .eq("status", "published")
        .maybeSingle();

      if (error) {
        console.error("Unable to validate donation campaign", error);
        return NextResponse.json(
          { error: "Unable to validate the selected campaign." },
          { status: 500 },
        );
      }

      if (!data) {
        return NextResponse.json(
          { error: "That campaign is not currently accepting donations." },
          { status: 400 },
        );
      }

      if (Number(data.raised_amount) >= Number(data.goal_amount)) {
        return NextResponse.json(
          { error: "This campaign has already reached its goal." },
          { status: 400 },
        );
      }

      campaign = data;
    }

    const reference = createDonationReference();
    const donationRecord = {
      amount,
      currency: currency as DonationCurrency,
      donor_name: isAnonymous ? null : donorName,
      donor_email: email,
      campaign_id: campaign?.id ?? null,
      is_anonymous: isAnonymous,
      is_test: secretKey.startsWith("sk_test_"),
      reference,
      status: "pending",
    };

    console.info(
      `[donations.initialize] Donation insert payload ${JSON.stringify({
        email_masked: maskEmail(email),
        campaign_id: donationRecord.campaign_id,
        campaign_id_type:
          donationRecord.campaign_id === null
            ? "null"
            : typeof donationRecord.campaign_id,
        amount: donationRecord.amount,
        amount_type: typeof donationRecord.amount,
        currency: donationRecord.currency,
        reference: donationRecord.reference,
        reference_non_empty: donationRecord.reference.length > 0,
        status: donationRecord.status,
      })}`,
    );

    const { error: insertError } = await supabase
      .from("donations")
      .insert(donationRecord);

    if (insertError) {
      console.error(
        `[donations.initialize] Supabase insert error ${JSON.stringify({
          code: insertError.code,
          message: insertError.message,
          details: insertError.details,
          hint: insertError.hint,
        })}`,
      );
      return NextResponse.json(
        { error: "We could not save your donation details. Please try again." },
        { status: 500 },
      );
    }

    const callbackUrl = new URL("/donate?paystack_callback=1", request.url);
    if (campaign) {
      callbackUrl.searchParams.set("campaign", campaign.slug);
    }

    const gatewayResponse = await fetch(
      "https://api.paystack.co/transaction/initialize",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${secretKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          amount: Math.round(amount * 100),
          currency,
          reference,
          callback_url: callbackUrl.toString(),
          metadata: {
            donation_reference: reference,
            campaign_id: campaign?.id ?? null,
            is_anonymous: isAnonymous,
          },
        }),
        cache: "no-store",
      },
    );

    let gatewayPayload: {
      status?: boolean;
      message?: string;
      data?: {
        authorization_url?: string;
        access_code?: string;
        reference?: string;
      };
    };
    try {
      gatewayPayload = await gatewayResponse.json();
    } catch {
      throw new Error("Paystack returned an unreadable initialisation response.");
    }

    const authorizationUrl = gatewayPayload.data?.authorization_url;
    const accessCode = gatewayPayload.data?.access_code;
    if (
      !gatewayResponse.ok ||
      !gatewayPayload.status ||
      !authorizationUrl ||
      !accessCode ||
      gatewayPayload.data?.reference !== reference
    ) {
      console.error("Paystack could not initialise donation", {
        status: gatewayResponse.status,
        message: gatewayPayload.message,
      });
      await supabase
        .from("donations")
        .update({ status: "abandoned" })
        .eq("reference", reference)
        .eq("status", "pending");
      return NextResponse.json(
        { error: "We could not start the payment. Please try again." },
        { status: 502 },
      );
    }

    return NextResponse.json({
      accessCode,
      authorizationUrl,
      reference,
    });
  } catch (error) {
    console.error("Unable to initialise donation", error);
    return NextResponse.json(
      { error: "We could not start the payment. Please try again." },
      { status: 500 },
    );
  }
}

function maskEmail(email: string) {
  return email.includes("@") ? "***@***" : "[masked]";
}
