import { NextResponse } from "next/server";
import { requireAdminApiAccess } from "@/lib/admin/admin-api-access";
import { createDonationReceiptPdf } from "@/lib/donations/admin-pdf";

const uuidPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  if (!uuidPattern.test(id)) {
    return NextResponse.json({ error: "Invalid donation ID." }, { status: 400 });
  }

  const access = await requireAdminApiAccess();
  if ("response" in access) return access.response;

  try {
    const { data: donation, error } = await access.supabase
      .from("donations")
      .select(
        "id, reference, amount, currency, donor_name, donor_email, campaign_id, status, paid_at, created_at, is_test, voided_by, voided_at, void_reason",
      )
      .eq("id", id)
      .maybeSingle();

    if (error) {
      console.error("Unable to load donation receipt", error);
      return NextResponse.json({ error: "Unable to load donation receipt." }, { status: 500 });
    }
    if (!donation) {
      return NextResponse.json({ error: "Donation not found." }, { status: 404 });
    }

    let campaignTitle: string | null = null;
    if (donation.campaign_id) {
      const { data: campaign, error: campaignError } = await access.supabase
        .from("campaigns")
        .select("title")
        .eq("id", donation.campaign_id)
        .maybeSingle();

      if (campaignError) {
        console.error("Unable to load receipt campaign title", campaignError);
        return NextResponse.json({ error: "Unable to load donation receipt." }, { status: 500 });
      }
      campaignTitle = campaign?.title ?? null;
    }

    const pdf = await createDonationReceiptPdf({
      amount: Number(donation.amount),
      currency: donation.currency,
      donor_name: donation.donor_name,
      donor_email: donation.donor_email,
      campaign_title: campaignTitle,
      status: donation.status,
      paid_at: donation.paid_at,
      created_at: donation.created_at,
      reference: donation.reference,
    });
    const safeReference = donation.reference.replace(/[^a-zA-Z0-9._-]/g, "_");

    return new Response(new Uint8Array(pdf), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="ESV-Receipt-${safeReference}.pdf"`,
      },
    });
  } catch (error) {
    console.error("Unable to create donation receipt PDF", error);
    return NextResponse.json({ error: "Unable to create donation receipt." }, { status: 500 });
  }
}
