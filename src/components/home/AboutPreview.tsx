import Button from "../shared/Button";
import { Heading2 } from "../shared/Heading";
import Paragraph from "../shared/Paragraph";

export default function AboutPreview() {
  return (
    <section className="bg-peach/20">
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 md:py-20 lg:grid-cols-[0.7fr_1.3fr] lg:px-8">
        <div>
          <span className="inline-flex rounded-full bg-yellow px-4 py-2 font-sans text-sm font-semibold text-army-green">
            Who We Are
          </span>
        </div>

        <div className="flex max-w-3xl flex-col items-start">
          <Heading2>Everyday people, serving everyday</Heading2>
          <Paragraph className="mt-5 max-w-2xl text-lg leading-8">
            Everyday Service Volunteers is a community-led organization supporting children, girls, widows and families in underserved communities through outreach, education support and simple acts of kindness.
          </Paragraph>
          <Button href="/about" variant="outline" size="md" className="mt-7">
            Learn More
          </Button>
        </div>
      </div>
    </section>
  );
}
