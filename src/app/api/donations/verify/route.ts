import { NextResponse } from "next/server";
import {
  finaliseSuccessfulDonation,
  isValidDonationReference,
  verifyPaystackTransaction,
} from "@/lib/donations/paystack-server";

export async function POST(request: Request) {
  let body: { reference?: unknown };
  try {
    body = (await request.json()) as { reference?: unknown };
  } catch {
    return NextResponse.json({ error: "A valid payment reference is required." }, { status: 400 });
  }

  if (!isValidDonationReference(body.reference)) {
    return NextResponse.json({ error: "A valid payment reference is required." }, { status: 400 });
  }

  let transaction;
  try {
    transaction = await verifyPaystackTransaction(body.reference);
  } catch (error) {
    console.error("Unable to verify donation with Paystack", error);
    return NextResponse.json(
      { error: "We could not confirm the payment with Paystack.", paymentSucceeded: false },
      { status: 502 },
    );
  }

  if (
    transaction.status !== "success" ||
    transaction.reference !== body.reference
  ) {
    return NextResponse.json({
      paymentSucceeded: false,
      status: transaction.status,
    });
  }

  try {
    const donation = await finaliseSuccessfulDonation(transaction);
    return NextResponse.json({
      paymentSucceeded: true,
      donation,
    });
  } catch (error) {
    console.error("Unable to finalise verified donation", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Unable to record this verified donation.",
        paymentSucceeded: true,
      },
      { status: 500 },
    );
  }
}
