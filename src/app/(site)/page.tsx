import type { Metadata } from "next";
import AboutPreview from "@/components/home/AboutPreview";
import CTABanner from "@/components/home/CTABanner";
import GallerySlider from "@/components/home/GallerySlider";
import Hero from "@/components/home/Hero";
import LatestEvents from "@/components/home/LatestEvents";
import SupportersSlider from "@/components/home/SupportersSlider";
import WhatWeDo from "@/components/home/WhatWeDo";
import { createSitePageMetadata } from "@/lib/site-metadata";

export const metadata: Metadata = createSitePageMetadata(
  "Everyday Service Volunteers | Serving Humanity Everyday",
  "Join ESV in supporting children, girls, widows, and families through practical community care, outreach, and education.",
);

export default function Home() {
  return (
    <>
      <Hero />
      <AboutPreview />
      <WhatWeDo />
      <GallerySlider />
      <LatestEvents />
      <SupportersSlider />
      <CTABanner />
    </>
  );
}
