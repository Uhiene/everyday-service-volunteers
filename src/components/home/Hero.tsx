import Image from "next/image";
import Button from "../shared/Button";
import { Heading1, Heading3 } from "../shared/Heading";
import Paragraph, { SmallText } from "../shared/Paragraph";

export default function Hero() {
  return (
    <section className="relative overflow-hidden bg-white">
      <div className="absolute -left-16 top-16 h-44 w-44 rounded-full bg-peach/70 blur-[1px]" aria-hidden="true" />
      <div className="absolute -right-17.5 top-20 h-36 w-36 rounded-[45%_55%_60%_40%] bg-yellow/75" aria-hidden="true" />
      <div className="absolute bottom-12 left-[44%] h-20 w-20 rounded-full bg-peach/60" aria-hidden="true" />

      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 md:py-20 lg:grid-cols-2 lg:px-8 lg:py-24">
        <div className="flex flex-col items-start">
          <span className="mb-5 rounded-full bg-peach px-4 py-2 text-sm font-semibold text-army-green">
            Serving Humanity Everyday
          </span>

          <Heading1 className="max-w-2xl">
            Small acts of service. Big change in our community.
          </Heading1>

          <Paragraph className="mt-6 max-w-xl text-lg leading-8">
            Everyday Service Volunteers supports children, girls, widows and families in underserved communities through outreach, education support and everyday kindness.
          </Paragraph>

          <div className="mt-8 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            <Button href="/donate" variant="donate" size="lg">
              Donate Now
            </Button>
            <Button href="/volunteer" variant="primary" size="lg">
              Volunteer With Us
            </Button>
          </div>

          <SmallText className="mt-7 text-army-green/70">
            Community-led • Volunteer-powered • Port Harcourt, Nigeria
          </SmallText>
        </div>

        <div className="relative mx-auto w-full max-w-xl px-4 pb-6 pt-4 sm:px-8">
          <div className="absolute left-0 top-0 h-[82%] w-[88%] rounded-[2.5rem] bg-peach" aria-hidden="true" />
          <div className="absolute bottom-0 right-0 h-[78%] w-[88%] rounded-[2.5rem] border-8 border-yellow bg-white" aria-hidden="true" />

          <div className="relative aspect-[4/4.3] overflow-hidden rounded-[2.25rem] border-8 border-white bg-white shadow-xl">
            <Image
              src="/Images/happy_volunteers.jpg"
              alt="Everyday Service Volunteers"
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-contain p-8"
              priority
            />
          </div>

          <div className="absolute -bottom-1 left-0 rounded-2xl bg-yellow px-5 py-4 shadow-lg sm:left-2">
            <SmallText className="text-army-green">
              Next Outreach
            </SmallText>
            <Heading3 className="mt-1 text-lg">
              Coming Soon
            </Heading3>
          </div>
        </div>
      </div>
    </section>
  );
}
