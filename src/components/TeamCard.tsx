import TeamPhoto from "@/components/team/TeamPhoto";
import type { PublishedTeamMember } from "@/lib/team/public";

interface TeamCardProps {
  member: PublishedTeamMember;
}

export default function TeamCard({ member }: TeamCardProps) {
  return (
    <article className="group overflow-hidden rounded-3xl border border-army-green/10 bg-white shadow-sm transition duration-200 hover:-translate-y-1 hover:border-[#FFD93D] hover:shadow-md">
      <TeamPhoto
        src={member.photo_url}
        fullName={member.full_name}
        alt={`${member.full_name}, ${member.role_title}`}
        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
        className="aspect-4/3 lg:aspect-3/4"
        imageClassName="transition-transform duration-300 group-hover:scale-105"
      />
      <div className="p-5 sm:p-6">
        <h3 className="font-heading text-xl font-semibold text-[#7BA05B]">
          {member.full_name}
        </h3>
        <p className="mt-1 font-sans text-sm font-semibold text-[#E85D75]">
          {member.role_title}
        </p>
        <p className="mt-3 font-sans text-sm leading-6 text-army-green/80">
          {member.bio}
        </p>
      </div>
    </article>
  );
}
