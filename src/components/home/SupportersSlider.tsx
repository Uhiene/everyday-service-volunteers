import { Heading2 } from "../shared/Heading";

const supporters = [
  "Your Logo Here",
  "Your Logo Here",
  "Your Logo Here",
  "Your Logo Here",
  "Your Logo Here",
  "Your Logo Here",
];

export default function SupportersSlider() {
  return (
    <section className="bg-white">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 md:py-20 lg:px-8">
        <Heading2>Our Supporters</Heading2>

        <div className="mt-8 overflow-x-auto pb-2">
          <div className="flex min-w-max gap-5">
            {supporters.map((supporter, index) => (
              <div
                key={`${supporter}-${index}`}
                className="flex h-24 w-52 items-center justify-center rounded-2xl border border-army-green/10 bg-peach/20 px-6 text-center"
              >
                <span className="font-heading text-base font-semibold text-army-green">
                  {supporter}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
