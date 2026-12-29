import { createDonationReceiptPdf } from "@/lib/donations/admin-pdf";
import {
  isValidDonationReference,
} from "@/lib/donations/paystack-server";
import { createServiceRoleClient } from "@/lib/supabase/admin";

const noStoreHeaders = { "Cache-Control": "private, no-store" };

export async function GET(request: Request) {
  const reference = new URL(request.url).searchParams.get("reference");
  if (!isValidDonationReference(reference)) {
    return receiptNotFound();
  }

  try {
    const supabase = createServiceRoleClient();
    const { data: donation, error } = await supabase
      .from("donations")
      .select(
        "reference, amount, currency, donor_name, donor_email, campaign_id, status, paid_at, created_at",
      )
      .eq("reference", reference)
      .eq("status", "success")
      .maybeSingle();

    if (error) {
      console.error("Unable to load verified donation receipt", error);
      return Response.json(
        { error: "Unable to generate receipt." },
        { status: 500, headers: noStoreHeaders },
      );
    }
    if (!donation) return receiptNotFound();

    let campaignTitle: string | null = null;
    if (donation.campaign_id) {
      const { data: campaign, error: campaignError } = await supabase
        .from("campaigns")
        .select("title")
        .eq("id", donation.campaign_id)
        .maybeSingle();

      if (campaignError) {
        console.error("Unable to load verified receipt campaign", campaignError);
        return Response.json(
          { error: "Unable to generate receipt." },
          { status: 500, headers: noStoreHeaders },
        );
      }
      campaignTitle = campaign?.title ?? null;
    }

    const pdf = await createDonationReceiptPdf({
      amount: Number(donation.amount),
      currency: donation.currency,
      donor_name: donation.donor_name,
      donor_email: donation.donor_email,
      campaign_title: campaignTitle,
      status: "success",
      paid_at: donation.paid_at,
      created_at: donation.created_at,
      reference: donation.reference,
    });

    return new Response(new Uint8Array(pdf), {
      headers: {
        ...noStoreHeaders,
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="ESV-Receipt-${donation.reference}.pdf"`,
        "X-Robots-Tag": "noindex, nofollow",
      },
    });
  } catch (error) {
    console.error("Unable to create verified donation receipt", error);
    return Response.json(
      { error: "Unable to generate receipt." },
      { status: 500, headers: noStoreHeaders },
    );
  }
}

function receiptNotFound() {
  return Response.json(
    { error: "No successful donation matches this reference." },
    { status: 404, headers: noStoreHeaders },
  );
}
