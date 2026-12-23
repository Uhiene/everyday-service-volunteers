export type EventCategory =
  | "Outreach"
  | "Education"
  | "Widows"
  | "Children"
  | "Volunteering"
  | "Community";

export type Event = {
  id: number;
  slug: string;
  title: string;
  date: string;
  location: string;
  category: EventCategory;
  image: string;
  description: string;
  content: string;
};

export const events: Event[] = [
  {
    id: 1,
    slug: "pad-a-girl-community-outreach",
    title: "Pad a Girl Community Outreach",
    date: "Coming Soon",
    location: "Port Harcourt, Nigeria",
    category: "Outreach",
    image: "/Images/menstural_pad_1.jpeg",
    description: "An outreach providing menstrual care supplies and confidence-building support for young girls.",
    content: "Everyday Service Volunteers will bring period care packs, practical guidance and encouragement to girls in underserved communities. The outreach is designed to help girls stay confident and continue their education without preventable barriers.",
  },
  {
    id: 2,
    slug: "feed-a-widow-community-day",
    title: "Feed a Widow Community Day",
    date: "Coming Soon",
    location: "Port Harcourt, Nigeria",
    category: "Widows",
    image: "/Images/foodpacks.jpg",
    description: "Volunteers will share food support and everyday kindness with widows and families.",
    content: "This community service day creates a practical support network for widows and vulnerable families. Volunteers will distribute food packs, offer encouragement and spend time listening to the needs of households in our host community.",
  },
  {
    id: 3,
    slug: "children-learning-support",
    title: "Children Learning Support",
    date: "Coming Soon",
    location: "Port Harcourt, Nigeria",
    category: "Children",
    image: "/Images/schoolpuplil.jpg",
    description: "A learning support session for children using books, supplies and caring mentorship.",
    content: "ESV volunteers will provide books, writing materials and friendly learning support for children in underserved communities. The program aims to make learning more accessible while building confidence and curiosity.",
  },
  {
    id: 4,
    slug: "community-kindness-week",
    title: "Community Kindness Week",
    date: "Coming Soon",
    location: "Port Harcourt, Nigeria",
    category: "Community",
    image: "/Images/cleaning_enviroment.jpg",
    description: "A week of small, practical acts of service for families and neighbours.",
    content: "Community Kindness Week will bring volunteers together for simple acts of service, including neighbourhood visits, donation drives and family support initiatives. Every contribution will be coordinated through a local, community-led volunteer team.",
  },
  {
    id: 5,
    slug: "back-to-school-kit-drive",
    title: "Back to School Kit Drive",
    date: "Coming Soon",
    location: "Port Harcourt, Nigeria",
    category: "Education",
    image: "/Images/teachinf_tech.jpg",
    description: "A donation drive providing school supplies and learning kits to children.",
    content: "The Back to School Kit Drive will gather essential learning materials for children who need extra support. Donations may include notebooks, writing materials, bags and other supplies identified with schools and community partners.",
  },
  {
    id: 6,
    slug: "volunteer-service-saturday",
    title: "Volunteer Service Saturday",
    date: "Coming Soon",
    location: "Port Harcourt, Nigeria",
    category: "Volunteering",
    image: "/Images/happy_volunteers.jpg",
    description: "A monthly service gathering for volunteers to learn, plan and serve together.",
    content: "Volunteer Service Saturday is a hands-on gathering for people who want to serve through meaningful community projects. Participants will help with planning, outreach preparation, logistics and family-focused support activities.",
  },
];

export default events;
