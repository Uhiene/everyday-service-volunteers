export type TeamMember = {
  name: string;
  role: string;
  bio: string;
  image: string;
};

export const team: TeamMember[] = [
  {
    name: "Alex Morgan",
    role: "Founder & Director",
    bio: "Leads ESV’s community vision and builds partnerships that turn everyday compassion into practical service.",
    image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=900&q=80",
  },
  {
    name: "Jordan Taylor",
    role: "Programmes Coordinator",
    bio: "Coordinates outreach activities and works with local communities to identify practical needs.",
    image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=900&q=80",
  },
  {
    name: "Sam Okafor",
    role: "Volunteer Lead",
    bio: "Welcomes, supports and organises volunteers so every service activity is thoughtful and well prepared.",
    image: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=900&q=80",
  },
  {
    name: "Riley Johnson",
    role: "Community Liaison",
    bio: "Builds trusted relationships with families, community groups and local partners across Port Harcourt.",
    image: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=900&q=80",
  },
  {
    name: "Casey Williams",
    role: "Outreach & Logistics",
    bio: "Helps organise the supplies, transport and on-the-ground details that make outreach possible.",
    image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=900&q=80",
  },
  {
    name: "Avery Eze",
    role: "Communications Coordinator",
    bio: "Shares ESV stories and updates, helping supporters stay connected to the impact of community service.",
    image: "https://images.unsplash.com/photo-1531123897727-8f129e1688ce?auto=format&fit=crop&w=900&q=80",
  },
];

export default team;
