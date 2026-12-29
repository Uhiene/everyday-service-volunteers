import type { Metadata } from "next";
import Link from "next/link";
import { Heading1, Heading2 } from "@/components/shared/Heading";
import Paragraph from "@/components/shared/Paragraph";
import { createSitePageMetadata } from "@/lib/site-metadata";

export const metadata: Metadata = createSitePageMetadata(
  "Privacy Policy | Everyday Service Volunteers",
  "Learn how Everyday Service Volunteers collects, uses, and protects personal information.",
);

const privacySections = [
  {
    title: "Information we collect",
    paragraphs: [
      "We collect information you choose to provide when you contact us, volunteer, register for an activity, or make a donation. This may include your name, email address, contact details, and information relevant to your request or participation.",
      "For donations, we receive transaction details needed to confirm and account for a gift, such as its amount, date, campaign, and payment reference.",
    ],
  },
  {
    title: "How we use information",
    paragraphs: [
      "We use information to respond to enquiries, coordinate volunteering and activities, confirm donations, provide receipts when available, maintain financial records, and protect the security of our services.",
      "We use information only for purposes connected with ESV's charitable work, administration, or legal obligations.",
    ],
  },
  {
    title: "Payments and service providers",
    paragraphs: [
      "Online payments are processed by Paystack. ESV receives transaction information needed to verify and record a donation; payment credentials are handled by the payment provider and are not stored by ESV through this website.",
      "We may use service providers to host the website, store information, or deliver communications. They receive only the information needed to provide their services. We may also disclose information when required by law or to protect people, ESV, or our services.",
    ],
  },
  {
    title: "Retention and your choices",
    paragraphs: [
      "We retain information for as long as it is reasonably needed for the purposes described above, including financial recordkeeping and legal obligations. You may contact us to request access to or correction of personal information, or to ask about its deletion. Some records may need to be retained.",
      "Please do not submit sensitive personal information about a child through a public form unless ESV has requested it and you are authorised to provide it.",
    ],
  },
  {
    title: "Cookies and policy updates",
    paragraphs: [
      "The website may use cookies or similar storage that is necessary for secure sign-in and core site functions. We may update this policy as our practices or obligations change; the current version will be posted on this page.",
    ],
  },
];

export default function PrivacyPage() {
  return (
    <>
      <section className="bg-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 md:py-24 lg:px-8">
          <span className="inline-flex rounded-full bg-peach px-4 py-2 font-sans text-sm font-semibold text-army-green">
            Everyday Service Volunteers
          </span>
          <Heading1 className="mt-6">Privacy Policy</Heading1>
          <Paragraph className="mt-5 max-w-3xl text-lg">
            This policy explains how ESV handles information provided through
            our website and services.
          </Paragraph>
          <p className="mt-4 font-sans text-sm text-army-green/65">
            Last updated: 29 December 2026
          </p>
        </div>
      </section>

      <section className="bg-peach/15">
        <div className="mx-auto max-w-4xl space-y-5 px-4 py-12 sm:px-6 md:py-16 lg:px-8">
          {privacySections.map((section) => (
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
            Questions about privacy?{" "}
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
