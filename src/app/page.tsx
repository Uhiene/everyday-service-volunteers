import AboutPreview from "@/components/home/AboutPreview";
import CTABanner from "@/components/home/CTABanner";
import GallerySlider from "@/components/home/GallerySlider";
import Hero from "@/components/home/Hero";
import LatestEvents from "@/components/home/LatestEvents";
import SupportersSlider from "@/components/home/SupportersSlider";
import WhatWeDo from "@/components/home/WhatWeDo";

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
