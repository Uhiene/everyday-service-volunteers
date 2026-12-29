import type { HTMLAttributes } from "react";
import ContentCoverImage from "@/components/shared/ContentCoverImage";
import { formatNaira, getCampaignAmounts } from "@/lib/campaigns/money";
import type { PublishedCampaign } from "@/lib/campaigns/public";
import DonationTrigger from "@/components/donations/DonationTrigger";
import Button from "./Button";
import { Heading3 } from "./Heading";
import Paragraph from "./Paragraph";

interface CampaignCardProps extends HTMLAttributes<HTMLElement> {
  campaign: PublishedCampaign;
}

export default function CampaignCard({ campaign, className = "", ...props }: CampaignCardProps) {
  const amounts = getCampaignAmounts(
    campaign.raised_amount,
    campaign.goal_amount,
  );
  const isGoalReached = campaign.raised_amount >= campaign.goal_amount;
  const visualProgress = isGoalReached ? 100 : amounts.visualProgress;
  return (
    <article className={`overflow-hidden rounded-3xl bg-white shadow-sm ${className}`} {...props}>
      <ContentCoverImage
        src={campaign.cover_image_url}
        alt={campaign.title}
        sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
        fallbackLabel="ESV Campaign"
        aspectRatio="fourThree"
      />

      <div className="flex flex-col gap-5 p-6">
        <Heading3>{campaign.title}</Heading3>
        <Paragraph>{campaign.excerpt ?? campaign.description}</Paragraph>
        {isGoalReached ? (
          <span className="self-start rounded-full bg-yellow/70 px-4 py-2 font-sans text-sm font-semibold text-army-green">
            Donation Completed 🎉
          </span>
        ) : null}

        <div>
          <div className="flex flex-wrap justify-between gap-2 font-sans text-sm">
            <span className="font-semibold text-army-green">
              Goal {formatNaira(campaign.goal_amount)}
            </span>
            <span className="text-army-green/80">
              Raised {formatNaira(campaign.raised_amount)}
            </span>
          </div>
          <div
            className="mt-3 h-3 overflow-hidden rounded-full bg-[#EAF2E6]"
            role="progressbar"
            aria-label={`${campaign.title} funding progress`}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(visualProgress)}
          >
            <div
              className="h-full rounded-full bg-[#2F4A2A]"
              style={{ width: `${visualProgress}%` }}
            />
          </div>
          <p className="mt-2 text-right font-sans text-xs font-semibold text-[#1F2937]/70">
            {Math.round(visualProgress)}% funded
          </p>
          <p className="mt-3 font-sans text-sm text-army-green/80">
            {isGoalReached ? (
              <>
                <strong className="text-army-green">{formatNaira(0)} left</strong>
                <span className="ml-2 font-semibold">Goal reached</span>
              </>
            ) : (
              <>
                Left{" "}
                <strong className="text-army-green">
                  {formatNaira(amounts.stillNeeded)}
                </strong>
              </>
            )}
          </p>
        </div>

        {isGoalReached ? (
          <div className="flex flex-col items-start gap-3">
            <Button
              type="button"
              variant="donate"
              size="sm"
              className="cursor-not-allowed opacity-70"
              disabled
            >
              Goal Reached
            </Button>
            <p className="font-sans text-sm text-army-green/80">
              Thank you! This campaign is fully funded.
            </p>
          </div>
        ) : campaign.status === "published" ? (
          <DonationTrigger
            campaignId={campaign.id}
            className="self-start"
            size="sm"
          />
        ) : (
          <span className="self-start rounded-full bg-[#F1F5F9] px-4 py-2 font-sans text-sm font-semibold text-[#475569]">
            Campaign completed
          </span>
        )}
      </div>
    </article>
  );
}
