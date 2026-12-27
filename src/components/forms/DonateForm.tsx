"use client";

import DonationForm from "@/components/donations/DonationForm";
import { useDonationPopup } from "@/components/donations/DonationProvider";
import type { DonationCampaignOption } from "@/components/donations/DonationForm";

export default function DonateForm({
  campaigns,
  initialCampaignId,
}: {
  campaigns: DonationCampaignOption[];
  initialCampaignId: string | null;
}) {
  const {
    submitDonation,
    retryPaymentVerification,
    status,
    message,
    reference,
  } = useDonationPopup();

  return (
    <DonationForm
      campaigns={campaigns}
      initialCampaignId={initialCampaignId}
      status={status}
      message={message}
      reference={reference}
      formId="general-donation"
      onSubmit={submitDonation}
      onRetryVerification={retryPaymentVerification}
    />
  );
}
