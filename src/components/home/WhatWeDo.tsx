import { Heading2 } from "../shared/Heading";
import SliderCard from "../shared/SliderCard";

const fallbackImage = "/esv_logo_512x512.png";

const activities = [
  {
    badge: "Girls",
    title: "Pad a Girl",
    description: "Helping girls access menstrual care, stay confident and continue their education.",
    image: "/Images/menstural_pad_1.jpeg",
  },
  {
    badge: "Widows",
    title: "Feed a Widow",
    description: "Providing practical food support and care to widows in our communities.",
    image: "/Images/foodpacks.jpg",
  },
  {
    badge: "Children",
    title: "Children Support",
    description: "Supporting children with learning resources, care and opportunities to thrive.",
    image: "/Images/schoolpuplil.jpg",
  },
  {
    badge: "Community",
    title: "Community Outreach",
    description: "Bringing volunteers together for simple, impactful acts of service for families.",
    image: "/Images/happy_volunteers.jpg",
  },
];

export default function WhatWeDo() {
  return (
    <section className="bg-white">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 md:py-20 lg:px-8">
        <Heading2>What We Do</Heading2>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {activities.map((activity) => (
            <SliderCard
              key={activity.title}
              image={activity.image || fallbackImage}
              imageAlt={activity.title}
              badge={activity.badge}
              title={activity.title}
              description={activity.description}
              buttonText="Learn More"
              href="/about"
            />
          ))}
        </div>
      </div>
    </section>
  );
}
