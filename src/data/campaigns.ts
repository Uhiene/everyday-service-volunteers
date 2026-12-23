export type Campaign = {
  title: string;
  goal: number;
  raised: number;
  image: string;
  description: string;
};

export const campaigns: Campaign[] = [
  {
    title: "Pad a Girl",
    goal: 500000,
    raised: 0,
    image: "/Images/menstural_pad_1.jpeg",
    description: "Help provide menstrual care packs and confidence-building support for girls in underserved communities.",
  },
  {
    title: "Feed a Widow",
    goal: 750000,
    raised: 0,
    image: "/Images/fooditems.jpg",
    description: "Support widows and vulnerable families through practical food supplies and compassionate community care.",
  },
  {
    title: "Buy Us Logistics",
    goal: 1000000,
    raised: 0,
    image: "/Images/buses.jpg",
    description: "Fund safe transportation, outreach supplies and volunteer logistics for community service programmes.",
  },
];

export default campaigns;
