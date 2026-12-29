import type { Metadata } from "next";
import { Heading1, Heading2 } from "@/components/shared/Heading";
import Paragraph from "@/components/shared/Paragraph";

export const metadata: Metadata = {
  title: "Donation Policy | Everyday Service Volunteers",
  description:
    "Read the terms that apply to donations made to Everyday Service Volunteers.",
};

const policySections = [
  {
    title: "Donations are voluntary gifts",
    body: "A donation to Everyday Service Volunteers (ESV) is a voluntary gift to support charitable work. It is not a purchase and does not provide goods or services in return.",
  },
  {
    title: "Refunds",
    body: "Donations are not refundable except where a payment was duplicated, a payment processing error occurred, or fraud is reported or identified. Contact ESV so we can review the transaction. We may ask for the payment reference and other information needed to investigate.",
  },
  {
    title: "Campaigns and additional funds",
    body: "If a campaign reaches or exceeds its goal, ESV may use additional funds for a similar charitable need, consistent with ESV's mission. This allows contributions to continue supporting people and communities with related needs.",
  },
  {
    title: "Payment references and complaints",
    body: "Keep the payment reference issued for your donation. It is your proof of transaction and must be included when contacting ESV about a payment, complaint, or refund request.",
  },
  {
    title: "Your right to give",
    body: "By donating, you confirm that the money is yours to give, or that you are authorised to give it on behalf of its owner, and that your donation does not involve funds obtained unlawfully.",
  },
];

export default function DonationPolicyPage() {
  return (
    <>
      <section className="bg-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 md:py-24 lg:px-8">
          <span className="inline-flex rounded-full bg-peach px-4 py-2 font-sans text-sm font-semibold text-army-green">
            Everyday Service Volunteers
          </span>
          <Heading1 className="mt-6">Donation Policy</Heading1>
          <Paragraph className="mt-6 max-w-3xl text-lg">
            Please read this policy before making a donation to ESV. By
            continuing with a donation, you agree to these terms.
          </Paragraph>
        </div>
      </section>

      <section className="bg-peach/15">
        <div className="mx-auto max-w-4xl space-y-5 px-4 py-12 sm:px-6 md:py-16 lg:px-8">
          {policySections.map((section) => (
            <article
              key={section.title}
              className="rounded-2xl bg-white p-6 shadow-sm sm:p-8"
            >
              <Heading2 className="text-2xl md:text-3xl">
                {section.title}
              </Heading2>
              <Paragraph className="mt-4">{section.body}</Paragraph>
            </article>
          ))}
          <p className="px-2 font-sans text-sm leading-6 text-army-green/75">
            For a question or complaint, please use our{" "}
            <a
              href="/contact"
              className="font-semibold text-army-green underline underline-offset-2"
            >
              contact page
            </a>{" "}
            and include your payment reference.
          </p>
        </div>
      </section>
    </>
  );
}
