import Image from "next/image";
import type { HTMLAttributes } from "react";
import type { Campaign } from "@/data/campaigns";
import Button from "./Button";
import { Heading3 } from "./Heading";
import Paragraph, { SmallText } from "./Paragraph";

interface CampaignCardProps extends HTMLAttributes<HTMLElement> {
  campaign: Campaign;
}

const formatNaira = (amount: number) =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(amount);

const fallbackImage = "/esv_logo_512x512.png";

export default function CampaignCard({ campaign, className = "", ...props }: CampaignCardProps) {
  const amountLeft = Math.max(campaign.goal - campaign.raised, 0);
  const progress = campaign.goal > 0 ? Math.min((campaign.raised / campaign.goal) * 100, 100) : 0;

  return (
    <article className={`overflow-hidden rounded-3xl bg-white shadow-sm ${className}`} {...props}>
      <div className="relative aspect-4/3 w-full bg-peach/20">
        <Image
          src={campaign.image || fallbackImage}
          alt={campaign.title}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="object-cover"
        />
      </div>

      <div className="flex flex-col gap-5 p-6">
        <Heading3>{campaign.title}</Heading3>
        <Paragraph>{campaign.description}</Paragraph>

        <div>
          <div className="mb-2 flex justify-between gap-4 font-sans text-sm">
            <span className="font-semibold text-army-green">Raised {formatNaira(campaign.raised)}</span>
            <span className="text-army-green/70">Goal {formatNaira(campaign.goal)}</span>
          </div>
          <div className="h-3 overflow-hidden rounded-full bg-army-green/10">
            <div className="h-full rounded-full bg-yellow" style={{ width: `${progress}%` }} />
          </div>
          <SmallText className="mt-3">
            <strong className="text-army-green">{formatNaira(amountLeft)}</strong> still needed
          </SmallText>
        </div>

        <Button href="#general-donation" variant="donate" size="sm" className="self-start">
          Donate
        </Button>
      </div>
    </article>
  );
}
