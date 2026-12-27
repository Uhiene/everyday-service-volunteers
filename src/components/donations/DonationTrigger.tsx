"use client";

import Button from "@/components/shared/Button";
import { useDonationPopup } from "./DonationProvider";

type DonationTriggerProps = {
  campaignId?: string;
  children?: string;
  className?: string;
  size?: "sm" | "md" | "lg";
};

export default function DonationTrigger({
  campaignId,
  children = "Donate",
  className,
  size = "sm",
}: DonationTriggerProps) {
  const { openDonation } = useDonationPopup();

  return (
    <Button
      className={className}
      onClick={() => openDonation(campaignId)}
      size={size}
      variant="donate"
    >
      {children}
    </Button>
  );
}
