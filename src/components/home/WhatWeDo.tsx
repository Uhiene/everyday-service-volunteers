import { Suspense } from "react";
import { io } from "next/cache";
import ProgrammeCard from "@/components/programmes/ProgrammeCard";
import CardSkeletonGrid from "@/components/shared/CardSkeletonGrid";
import { Heading2 } from "../shared/Heading";
import { getPublishedProgrammes } from "@/lib/programmes/public";

export default function WhatWeDo() {
  return (
    <section className="bg-white">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 md:py-20 lg:px-8">
        <Heading2>What We Do</Heading2>
        <Suspense fallback={<ProgrammesLoading />}>
          <PublishedProgrammes />
        </Suspense>
      </div>
    </section>
  );
}

function ProgrammesLoading() {
  return (
    <CardSkeletonGrid
      kind="programme"
      count={4}
      className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4"
    />
  );
}

async function PublishedProgrammes() {
  await io();
  const programmes = await getPublishedProgrammes();

  if (programmes.length === 0) {
    return (
      <p className="mt-8 rounded-2xl border border-[#E5E7EB] bg-[#F9FAFB] p-6 text-[#1F2937]/75">
        Our programmes are being updated. Please check back soon.
      </p>
    );
  }

  return (
    <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
      {programmes.map((programme) => (
        <ProgrammeCard key={programme.id} programme={programme} />
      ))}
    </div>
  );
}
