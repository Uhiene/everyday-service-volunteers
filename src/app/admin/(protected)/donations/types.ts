import type { AdminDonationRecord } from "@/lib/donations/admin-tools";

export type AdminDonation = AdminDonationRecord;

export type AdminDonationCampaign = {
  id: string;
  title: string;
};
