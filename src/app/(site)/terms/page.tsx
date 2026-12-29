import type { Metadata } from "next";
import Link from "next/link";
import { Heading1, Heading2 } from "@/components/shared/Heading";
import Paragraph from "@/components/shared/Paragraph";
import { createSitePageMetadata } from "@/lib/site-metadata";

export const metadata: Metadata = createSitePageMetadata(
  "Terms of Use | Everyday Service Volunteers",
  "Read the terms for using the Everyday Service Volunteers website and services.",
);

const termsSections = [
  {
    title: "Using this website",
    paragraphs: [
      "You may use this website for lawful purposes and in a way that does not disrupt the site, compromise its security, or interfere with other people's use of it.",
      "Website information is provided for general information about ESV, its programmes, events, and ways to participate. Details may change, and you should contact ESV when you need confirmation about a specific activity.",
    ],
  },
  {
    title: "Donations",
    paragraphs: [
      "Donations are voluntary gifts. Online payments are processed by Paystack and are subject to the separate Donation Policy, which explains refunds, campaign goals, and payment references.",
    ],
  },
  {
    title: "Content and third-party services",
    paragraphs: [
      "The website may contain text, images, and other materials about ESV's work. Please contact ESV before reusing material unless a different licence or permission is clearly stated.",
      "The website may link to third-party services, including payment providers. Those services operate under their own terms and privacy practices; ESV does not control their systems.",
    ],
  },
  {
    title: "Availability and changes",
    paragraphs: [
      "We work to keep the website available and information useful, but cannot guarantee uninterrupted access or that every item will always be current. We may update the website or these terms from time to time. The current version will be posted here.",
      "Nothing in these terms limits any rights that cannot be limited under applicable law.",
    ],
  },
];

export default function TermsPage() {
  return (
    <>
      <section className="bg-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 md:py-24 lg:px-8">
          <span className="inline-flex rounded-full bg-yellow px-4 py-2 font-sans text-sm font-semibold text-army-green">
            Everyday Service Volunteers
          </span>
          <Heading1 className="mt-6">Terms of Use</Heading1>
          <Paragraph className="mt-5 max-w-3xl text-lg">
            These terms apply when you access or use the ESV website.
          </Paragraph>
          <p className="mt-4 font-sans text-sm text-army-green/65">
            Last updated: 29 December 2026
          </p>
        </div>
      </section>

      <section className="bg-peach/15">
        <div className="mx-auto max-w-4xl space-y-5 px-4 py-12 sm:px-6 md:py-16 lg:px-8">
          {termsSections.map((section) => (
            <article
              key={section.title}
              className="rounded-2xl bg-white p-6 shadow-sm sm:p-8"
            >
              <Heading2 className="text-2xl md:text-3xl">
                {section.title}
              </Heading2>
              <div className="mt-4 space-y-3">
                {section.paragraphs.map((paragraph) => (
                  <Paragraph key={paragraph}>{paragraph}</Paragraph>
                ))}
              </div>
            </article>
          ))}
          <p className="px-2 font-sans text-sm leading-6 text-army-green/75">
            Questions about these terms?{" "}
            <Link
              href="/contact"
              className="font-semibold text-army-green underline underline-offset-2"
            >
              Contact ESV
            </Link>
            .
          </p>
        </div>
      </section>
    </>
  );
}
