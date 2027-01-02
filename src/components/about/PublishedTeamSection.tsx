import SectionHeading from "@/components/shared/SectionHeading";
import CardSkeletonGrid from "@/components/shared/CardSkeletonGrid";
import TeamCard from "@/components/TeamCard";
import { getPublishedTeamMembers } from "@/lib/team/public";

export default async function PublishedTeamSection() {
  const teamMembers = await getPublishedTeamMembers();

  if (teamMembers.length === 0) {
    return null;
  }

  return (
    <section className="bg-white">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 md:py-20 lg:px-8">
        <SectionHeading
          badge="Meet the Team"
          title="Meet Our Team"
          description="The people bringing everyday compassion to life through community service."
          align="center"
        />
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {teamMembers.map((member) => (
            <TeamCard key={member.id} member={member} />
          ))}
        </div>
      </div>
    </section>
  );
}

export function PublishedTeamSkeleton() {
  return (
    <section className="bg-white">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 md:py-20 lg:px-8">
        <SectionHeading
          badge="Meet the Team"
          title="Meet Our Team"
          description="The people bringing everyday compassion to life through community service."
          align="center"
        />
        <CardSkeletonGrid
          kind="team"
          count={4}
          className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4"
        />
      </div>
    </section>
  );
}
