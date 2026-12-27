import Link from "next/link";
import { Suspense } from "react";
import { io } from "next/cache";
import { redirect } from "next/navigation";
import AdminPageLoading from "@/components/admin/AdminPageLoading";
import { getCurrentAdminProfile } from "@/lib/admin/profile";
import CampaignForm from "../CampaignForm";
import { createCampaign } from "../actions";

export default function NewAdminCampaignPage() {
  return (
    <Suspense fallback={<AdminPageLoading />}>
      <NewAdminCampaignContent />
    </Suspense>
  );
}

async function NewAdminCampaignContent() {
  await io();
  const profile = await getCurrentAdminProfile();

  if (profile.status === "unauthenticated") {
    redirect("/admin/login");
  }

  if (profile.status === "profile-error") {
    redirect("/admin?access=profile-error");
  }

  if (profile.status === "no-profile") {
    redirect("/admin");
  }

  return (
    <section>
      <Link
        href="/admin/campaigns"
        className="text-sm font-semibold text-[#2F4A2A] hover:underline"
      >
        Back to Campaigns
      </Link>
      <p className="mb-2 mt-5 text-sm font-semibold uppercase tracking-wide text-[#1F2937]/70">
        Fundraising
      </p>
      <h1 className="mb-6 text-3xl font-bold text-[#1F2937]">
        New Campaign
      </h1>
      <CampaignForm action={createCampaign} userId={profile.userId} />
    </section>
  );
}
