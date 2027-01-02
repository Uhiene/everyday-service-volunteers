import type { Metadata } from "next";
import { Suspense } from "react";
import { io } from "next/cache";
import ProgrammeCard from "@/components/programmes/ProgrammeCard";
import CardSkeletonGrid from "@/components/shared/CardSkeletonGrid";
import { Heading1 } from "@/components/shared/Heading";
import Paragraph from "@/components/shared/Paragraph";
import { createSitePageMetadata } from "@/lib/site-metadata";
import { getPublishedProgrammes } from "@/lib/programmes/public";

export const metadata: Metadata = createSitePageMetadata(
  "Our Programmes | Everyday Service Volunteers",
  "Explore ESV programmes supporting children, girls, widows, and families in underserved communities.",
);

export default function ProgrammesPage() {
  return (
    <section className="bg-peach/10">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 md:py-16 lg:px-8">
        <header className="mx-auto mb-10 max-w-3xl text-center md:mb-14">
          <span className="inline-flex rounded-full bg-yellow px-4 py-2 font-sans text-sm font-semibold text-army-green">
            Everyday Service Volunteers
          </span>
          <Heading1 className="mt-5">Our Programmes</Heading1>
          <Paragraph className="mx-auto mt-4 max-w-2xl">
            Discover how ESV turns compassion into practical support for
            children, girls, widows, and families.
          </Paragraph>
        </header>
        <Suspense fallback={<ProgrammesFallback />}>
          <PublishedProgrammes />
        </Suspense>
      </div>
    </section>
  );
}

function ProgrammesFallback() {
  return (
    <CardSkeletonGrid
      kind="programme"
      count={4}
      className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4"
    />
  );
}

async function PublishedProgrammes() {
  await io();
  const programmes = await getPublishedProgrammes();

  if (!programmes.length) {
    return (
      <p className="rounded-2xl border border-[#E5E7EB] bg-white p-6 text-center text-[#1F2937]/75">
        Our programmes are being updated. Please check back soon.
      </p>
    );
  }

  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
      {programmes.map((programme) => (
        <ProgrammeCard key={programme.id} programme={programme} />
      ))}
    </div>
  );
}
