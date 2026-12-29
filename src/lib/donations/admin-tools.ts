export type AdminDonationRecord = {
  id: string;
  reference: string;
  amount: number;
  currency: string;
  donor_name: string | null;
  donor_email: string;
  campaign_id: string | null;
  campaign_title: string | null;
  status: string;
  paid_at: string | null;
  created_at: string;
  is_test: boolean;
  voided_by: string | null;
  voided_at: string | null;
  void_reason: string | null;
};

export type DonationFilters = {
  search: string;
  from: string;
  to: string;
  campaignId: string;
  status: string;
};

export function donationDateKey(donation: AdminDonationRecord) {
  const date = new Date(donation.paid_at ?? donation.created_at);
  const parts = new Intl.DateTimeFormat("en-CA", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    timeZone: "Africa/Lagos",
  }).formatToParts(date);
  const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  return `${values.year}-${values.month}-${values.day}`;
}

export function filterDonationRecords(
  donations: AdminDonationRecord[],
  filters: DonationFilters,
) {
  const query = filters.search.trim().toLowerCase();

  return donations.filter((donation) => {
    const matchesSearch =
      !query ||
      [
        donation.reference,
        donation.donor_email,
        donation.donor_name ?? "",
      ].some((value) => value.toLowerCase().includes(query));
    const donationDate = donationDateKey(donation);

    return (
      matchesSearch &&
      (!filters.from || donationDate >= filters.from) &&
      (!filters.to || donationDate <= filters.to) &&
      (!filters.campaignId ||
        (filters.campaignId === "general"
          ? donation.campaign_id === null
          : donation.campaign_id === filters.campaignId)) &&
      (filters.status === "all" || donation.status === filters.status)
    );
  });
}

export function formatDonationDateInLagos(value: string) {
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Africa/Lagos",
  }).format(new Date(value));
}
