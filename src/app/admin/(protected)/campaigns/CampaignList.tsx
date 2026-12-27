import Link from "next/link";
import ContentCoverImage from "@/components/shared/ContentCoverImage";
import { formatNaira, getCampaignAmounts } from "@/lib/campaigns/money";
import DeleteCampaignButton from "./DeleteCampaignButton";
import type { AdminCampaignListItem } from "./types";

export default function CampaignList({
  campaigns,
  canDelete,
}: {
  campaigns: AdminCampaignListItem[];
  canDelete: boolean;
}) {
  return (
    <section>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-2 text-sm font-semibold uppercase tracking-wide text-[#1F2937]/70">
            Fundraising
          </p>
          <h1 className="text-3xl font-bold text-[#1F2937]">Campaigns</h1>
        </div>
        <Link
          href="/admin/campaigns/new"
          className="inline-flex w-fit items-center justify-center rounded-lg bg-[#2F4A2A] px-4 py-2.5 font-semibold text-white hover:bg-[#22371F]"
        >
          New Campaign
        </Link>
      </div>

      {campaigns.length === 0 ? (
        <div className="rounded-2xl border border-[#E5E7EB] bg-white p-8 text-center">
          <p className="font-semibold text-[#1F2937]">No campaigns yet</p>
          <p className="mt-2 text-sm text-[#1F2937]/70">
            Create a campaign to get started.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[#E5E7EB] bg-white">
          <table className="w-full min-w-[1050px] border-collapse text-left">
            <thead className="bg-[#F9FAFB] text-sm text-[#1F2937]">
              <tr>
                <th scope="col" className="px-5 py-3 font-semibold">
                  Image
                </th>
                <th scope="col" className="px-5 py-3 font-semibold">
                  Campaign
                </th>
                <th scope="col" className="px-5 py-3 font-semibold">
                  Goal
                </th>
                <th scope="col" className="px-5 py-3 font-semibold">
                  Raised
                </th>
                <th scope="col" className="px-5 py-3 font-semibold">
                  Progress
                </th>
                <th scope="col" className="px-5 py-3 font-semibold">
                  Status
                </th>
                <th scope="col" className="px-5 py-3 font-semibold">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E7EB]">
              {campaigns.map((campaign) => {
                const amounts = getCampaignAmounts(
                  campaign.raised_amount,
                  campaign.goal_amount,
                );

                return (
                  <tr key={campaign.id}>
                    <td className="w-36 px-5 py-4">
                      <div className="w-28 overflow-hidden rounded-lg">
                        <ContentCoverImage
                          src={campaign.cover_image_url}
                          alt={campaign.title}
                          sizes="112px"
                          fallbackLabel="ESV"
                          aspectRatio="fourThree"
                        />
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <Link
                        href={`/admin/campaigns/${encodeURIComponent(campaign.id)}/edit`}
                        className="font-semibold text-[#1F2937] underline decoration-transparent underline-offset-4 hover:text-[#2F4A2A] hover:decoration-[#2F4A2A]"
                      >
                        {campaign.title}
                      </Link>
                      <p className="mt-1 text-xs text-[#1F2937]/60">
                        Sort order: {campaign.sort_order}
                      </p>
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 text-sm text-[#1F2937]/80">
                      {formatNaira(campaign.goal_amount)}
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 text-sm text-[#1F2937]/80">
                      {formatNaira(campaign.raised_amount)}
                    </td>
                    <td className="px-5 py-4">
                      <p className="mb-2 text-sm font-semibold text-[#1F2937]">
                        {Math.round(amounts.progress)}%
                      </p>
                      <div
                        className="h-2.5 w-28 overflow-hidden rounded-full bg-[#EAF2E6]"
                        role="progressbar"
                        aria-label={`${campaign.title} funding progress`}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-valuenow={Math.round(amounts.visualProgress)}
                      >
                        <div
                          className="h-full rounded-full bg-[#2F4A2A]"
                          style={{ width: `${amounts.visualProgress}%` }}
                        />
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                          campaign.status === "published"
                            ? "bg-[#2F4A2A] text-white"
                            : campaign.status === "completed"
                              ? "bg-[#EAF2E6] text-[#2F4A2A]"
                              : "bg-[#E5E7EB] text-[#1F2937]"
                        }`}
                      >
                        {campaign.status === "published"
                          ? "Published"
                          : campaign.status === "completed"
                            ? "Completed"
                            : "Draft"}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <Link
                          href={`/admin/campaigns/${encodeURIComponent(campaign.id)}/edit`}
                          className="rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm font-semibold text-[#1F2937] hover:bg-[#F9FAFB]"
                        >
                          Edit
                        </Link>
                        {canDelete ? (
                          <DeleteCampaignButton
                            campaignId={campaign.id}
                            campaignTitle={campaign.title}
                          />
                        ) : null}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
