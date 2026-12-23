import Image from "next/image";
import Button from "../shared/Button";
import { Heading2 } from "../shared/Heading";
import Paragraph from "../shared/Paragraph";

const highlights = [
  "Community-led",
  "Volunteer-powered",
  "Supporting children, girls and widows",
];

export default function AboutPreview() {
  return (
    <section className="overflow-hidden bg-peach/20">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 md:py-20 lg:grid-cols-2 lg:px-8">
        <div className="relative order-1 mx-auto w-full max-w-xl pb-8 pr-8 sm:pb-10 sm:pr-10">
          <div className="absolute -bottom-1 right-0 h-36 w-36 rounded-full bg-[#FFD93D] sm:h-44 sm:w-44" aria-hidden="true" />
          <div className="relative aspect-4/3 overflow-hidden rounded-4xl shadow-lg">
            <Image
              src="/Images/volunteers_1.jpg"
              alt="Everyday Service Volunteers serving the community"
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
          </div>
          <div className="absolute bottom-0 right-0 aspect-square w-2/5 overflow-hidden rounded-3xl border-4 border-white shadow-xl sm:border-8">
            <Image
              src="/Images/volunteers.jpg"
              alt="Community members participating in an outreach"
              fill
              sizes="(max-width: 640px) 40vw, 220px"
              className="object-cover"
            />
          </div>
        </div>

        <div className="order-2 flex max-w-3xl flex-col items-start">
          <span className="mb-4 inline-flex rounded-full bg-[#FFD93D] px-4 py-2 font-sans text-sm font-semibold text-[#145333]">
            Who We Are
          </span>
          <Heading2>Everyday people, serving every day</Heading2>
          <Paragraph className="mt-5 max-w-2xl text-lg leading-8">
            Everyday Service Volunteers is a community-led organisation supporting children, girls, widows and families in underserved communities through outreach, education support and simple acts of kindness.
          </Paragraph>

          <ul className="mt-6 flex flex-col gap-3">
            {highlights.map((highlight) => (
              <li key={highlight} className="flex items-start gap-3 font-sans text-base text-[#145333]">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#FFD93D] text-sm font-bold text-[#145333]" aria-hidden="true">
                  ✓
                </span>
                <span>{highlight}</span>
              </li>
            ))}
          </ul>

          <Button href="/about" variant="outline" size="md" className="mt-7 border-[#7BA05B] text-[#7BA05B]">
            Learn More
          </Button>
        </div>
      </div>
    </section>
  );
}
