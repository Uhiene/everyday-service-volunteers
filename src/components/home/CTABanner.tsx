import Button from "../shared/Button";
import { Heading2 } from "../shared/Heading";

export default function CTABanner() {
  return (
    <section className="bg-army-green">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-8 px-4 py-14 text-center sm:px-6 md:flex-row md:text-left lg:px-8 lg:py-16">
        <Heading2 className="max-w-2xl text-white">
          Be part of the next outreach
        </Heading2>

        <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
          <Button href="/donate" variant="donate" size="lg">
            Donate
          </Button>
          <Button href="/volunteer" variant="outline" size="lg" className="border-white text-white hover:bg-white hover:text-army-green">
            Volunteer
          </Button>
        </div>
      </div>
    </section>
  );
}
