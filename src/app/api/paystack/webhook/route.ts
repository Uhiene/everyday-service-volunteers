import { NextResponse } from "next/server";
import {
  finaliseSuccessfulDonation,
  getPaystackSecretKey,
  isValidDonationReference,
  verifyPaystackTransaction,
  verifyPaystackWebhookSignature,
} from "@/lib/donations/paystack-server";

export async function POST(request: Request) {
  let secretKey: string;
  try {
    secretKey = getPaystackSecretKey();
  } catch {
    return NextResponse.json(
      { error: "Paystack webhook verification is not configured." },
      { status: 503 },
    );
  }

  const rawBody = await request.text();
  const signature = request.headers.get("x-paystack-signature");
  if (!verifyPaystackWebhookSignature(rawBody, signature, secretKey)) {
    return NextResponse.json({ error: "Invalid webhook signature." }, { status: 401 });
  }

  let event: {
    event?: unknown;
    data?: { reference?: unknown };
  };
  try {
    event = JSON.parse(rawBody) as typeof event;
  } catch {
    return NextResponse.json({ error: "Invalid webhook payload." }, { status: 400 });
  }

  if (event.event !== "charge.success") {
    return NextResponse.json({ received: true });
  }

  const reference = event.data?.reference;
  if (!isValidDonationReference(reference)) {
    return NextResponse.json({ error: "Invalid donation reference." }, { status: 400 });
  }

  try {
    const transaction = await verifyPaystackTransaction(reference);
    if (transaction.status !== "success" || transaction.reference !== reference) {
      return NextResponse.json({ received: true, paymentSucceeded: false });
    }

    const donation = await finaliseSuccessfulDonation(transaction);
    return NextResponse.json({ received: true, donation });
  } catch (error) {
    console.error("Unable to process Paystack webhook", error);
    return NextResponse.json(
      { error: "Unable to record the verified Paystack donation." },
      { status: 500 },
    );
  }
}
