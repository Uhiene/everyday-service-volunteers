import { Suspense } from "react";
import type { Metadata } from "next";
import { io } from "next/cache";
import DonateForm from "@/components/forms/DonateForm";
import DonationProvider, {
  type DonationCampaignOption,
} from "@/components/donations/DonationProvider";
import Button from "@/components/shared/Button";
import CampaignCard from "@/components/shared/CampaignCard";
import CardSkeletonGrid from "@/components/shared/CardSkeletonGrid";
import { Heading1, Heading2, Heading3 } from "@/components/shared/Heading";
import Paragraph from "@/components/shared/Paragraph";
import SectionHeading from "@/components/shared/SectionHeading";
import SliderCard from "@/components/shared/SliderCard";
import { getPublicCampaigns } from "@/lib/campaigns/public";
import { createSitePageMetadata } from "@/lib/site-metadata";

export const metadata: Metadata = createSitePageMetadata(
  "Donate to ESV | Everyday Service Volunteers",
  "Support ESV's community outreach and programmes with a secure donation.",
);

const finishedProjects = [
  {
    title: "School Kit Outreach",
    description: "Learning materials and encouragement delivered to children in a community outreach.",
    image: "/Images/books.jpg",
  },
  {
    title: "Community Care Visit",
    description: "A volunteer-led visit providing practical support and companionship to local families.",
    image: "/Images/community.jpg",
  },
  {
    title: "Pad a Girl Pilot",
    description: "A completed pilot that introduced menstrual care support and confidence education.",
    image: "/Images/menstrual_pad.jpg",
  },
  {
    title: "Widow Support Day",
    description: "A completed service day providing food and everyday care to widows.",
    image: "/Images/widows.jpg",
  },
];

const thankYouComments = [
  {
    title: "“Your kindness reached us.”",
    description: "A mother shared how the outreach supplies helped her family during a difficult period.",
    role: "Community member",
    image: "/Images/testimonial_cmother.jpg",
    imageAlt: "Mother sharing her experience with community support",
  },
  {
    title: "“We felt supported.”",
    description: "A community partner thanked the volunteers for listening, serving and staying present.",
    role: "Community partner",
    image: "/Images/testimonial_cchild.jpg",
    imageAlt: "Child from a community reached through ESV support",
  },
  {
    title: "“The children are smiling.”",
    description: "Teachers celebrated the learning resources that made lessons more engaging.",
    role: "Local teacher",
    image: "/Images/testimonial_childern.jpg",
    imageAlt: "Children smiling together after a community outreach",
  },
];

type DonateSearchParams = Promise<{
  campaign?: string | string[];
  openDonation?: string | string[];
  paystack_callback?: string | string[];
  reference?: string | string[];
  trxref?: string | string[];
}>;

export default function Page({
  searchParams,
}: {
  searchParams: DonateSearchParams;
}) {
  return (
    <>
      <section className="relative overflow-hidden bg-white">
        <div className="absolute -left-16 top-12 h-44 w-44 rounded-full bg-peach/60" aria-hidden="true" />
        <div className="absolute right-0 top-16 h-32 w-32 rounded-[45%_55%_60%_40%] bg-yellow/75" aria-hidden="true" />

        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 md:py-24 lg:px-8">
          <div className="max-w-3xl">
            <span className="inline-flex rounded-full bg-yellow px-4 py-2 font-sans text-sm font-semibold text-army-green">
              Give with purpose
            </span>
            <Heading1 className="mt-6">Donate to Everyday Service</Heading1>
            <Paragraph className="mt-6 max-w-2xl text-lg leading-8">
              Your support helps ESV reach children, girls, widows and families with practical care, education support and community kindness.
            </Paragraph>
          </div>
        </div>
      </section>

      <Suspense fallback={<CampaignsLoading />}>
        <DonationContent searchParams={searchParams} />
      </Suspense>

      <section className="bg-army-green">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 md:py-20 lg:px-8">
          <Heading2 className="text-white">Finished Projects</Heading2>
          <Paragraph className="mt-4 max-w-2xl text-white/75">
            Completed community projects made possible through shared generosity and volunteer effort.
          </Paragraph>

          <div className="mt-8 flex snap-x snap-mandatory gap-6 overflow-x-auto pb-4">
            {finishedProjects.map((project) => (
              <SliderCard
                key={project.title}
                image={project.image}
                imageAlt={project.title}
                imageClassName="grayscale"
                badge="Completed"
                title={project.title}
                description={project.description}
                buttonText="See Updates"
                href="/events"
                className="w-[82vw] shrink-0 snap-start sm:w-80"
              />
            ))}
          </div>
        </div>
      </section>

      <section className="bg-peach/15">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 md:py-20 lg:px-8">
          <SectionHeading
            badge="Thank You"
            title="Kind words from our community"
            description="The encouragement and gratitude shared after outreach remind us why everyday service matters."
            align="center"
          />

           <div className="mt-8 flex snap-x snap-mandatory gap-6 overflow-x-auto pb-4">
            {thankYouComments.map((comment) => (
              <SliderCard
                key={comment.title}
                image={comment.image}
                imageAlt="Everyday Service Volunteers"
                badge="Community"
                title={comment.title}
                description={comment.description}
                buttonText="Read Story"
                href="/events"
                className="w-[82vw] shrink-0 snap-start sm:w-80"
              />
            ))}
          </div>
        </div>
      </section>

      <section className="bg-yellow">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-8 px-4 py-14 text-center sm:px-6 md:flex-row md:text-left lg:px-8">
          <Heading2 className="max-w-2xl">Can you serve with us too?</Heading2>
          <Button href="/volunteer" variant="primary" size="lg">
            Volunteer With Us
          </Button>
        </div>
      </section>
    </>
  );
}

function CampaignsLoading() {
  return (
    <section className="bg-peach/15">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 md:py-20 lg:px-8">
        <SectionHeading
          badge="Active Campaigns"
          title="Choose a cause"
          description="Support a specific campaign and help move community projects forward."
        />
        <CardSkeletonGrid
          kind="campaign"
          count={3}
          className="mt-8 grid gap-6 md:grid-cols-3"
        />
      </div>
    </section>
  );
}

async function DonationContent({
  searchParams,
}: {
  searchParams: DonateSearchParams;
}) {
  await io();
  const [params, campaigns] = await Promise.all([
    searchParams,
    getPublicCampaigns(),
  ]);
  const campaignSlug = firstQueryValue(params.campaign);
  const callback = firstQueryValue(params.paystack_callback) === "1";
  const openDonation = firstQueryValue(params.openDonation) === "1";
  const suppliedReference =
    firstQueryValue(params.reference) ?? firstQueryValue(params.trxref) ?? "";
  const callbackReference =
    callback &&
    /^ESV-\d{13}-(?:[a-f0-9]{12}|[a-f0-9]{32})$/i.test(suppliedReference)
      ? suppliedReference
      : null;
  const initialCampaignId =
    campaigns.find(
      (campaign) =>
        campaign.status === "published" &&
        campaign.raised_amount < campaign.goal_amount &&
        campaign.slug === campaignSlug,
    )?.id ?? null;
  const donationOptions: DonationCampaignOption[] = campaigns
    .filter(
      (campaign) =>
        campaign.status === "published" &&
        campaign.raised_amount < campaign.goal_amount,
    )
    .map(({ id, slug, title }) => ({ id, slug, title }));

  return (
    <DonationProvider
      campaigns={donationOptions}
      initialCampaignId={initialCampaignId}
      initialOpen={openDonation}
      initialReference={callbackReference}
    >
      <section className="bg-peach/15">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 md:py-20 lg:px-8">
          <SectionHeading
            badge="Active Campaigns"
            title="Choose a cause"
            description="Support a specific campaign and help move community projects forward."
          />

          <PublicCampaignCards campaigns={campaigns} />
        </div>
      </section>

      <section className="bg-white">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 md:py-20 lg:grid-cols-2 lg:px-8">
          <div>
            <SectionHeading
              badge="General Donation"
              title="Every amount makes room for care"
              description="Give any amount and choose where you would like your support to go."
            />
            <div className="mt-6 grid grid-cols-2 gap-4">
              <div className="rounded-2xl bg-peach/30 p-5">
                <Heading3>Flexible</Heading3>
                <Paragraph className="mt-2">Support the greatest current need.</Paragraph>
              </div>
              <div className="rounded-2xl bg-yellow/25 p-5">
                <Heading3>Community-led</Heading3>
                <Paragraph className="mt-2">Your gift supports local volunteer action.</Paragraph>
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-army-green/10 bg-peach/10 p-6 sm:p-8">
            <DonateForm
              campaigns={donationOptions}
              initialCampaignId={initialCampaignId}
            />
          </div>
        </div>
      </section>
    </DonationProvider>
  );
}

function PublicCampaignCards({
  campaigns,
}: {
  campaigns: Awaited<ReturnType<typeof getPublicCampaigns>>;
}) {
  if (campaigns.length === 0) {
    return (
      <p className="mt-8 rounded-2xl border border-[#E5E7EB] bg-white p-6 text-[#1F2937]/75">
        No campaigns are available right now. Please check back soon.
      </p>
    );
  }

  return (
    <div className="mt-8 grid gap-6 md:grid-cols-3">
      {campaigns.map((campaign) => (
        <CampaignCard key={campaign.id} campaign={campaign} />
      ))}
    </div>
  );
}

function firstQueryValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}
