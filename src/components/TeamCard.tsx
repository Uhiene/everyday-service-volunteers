import Image from "next/image";
import type { TeamMember } from "@/data/team";

interface TeamCardProps {
  member: TeamMember;
}

export default function TeamCard({ member }: TeamCardProps) {
  return (
    <article className="group overflow-hidden rounded-3xl border border-army-green/10 bg-white shadow-sm transition duration-200 hover:-translate-y-1 hover:border-[#FFD93D] hover:shadow-md">
      <div className="relative aspect-4/3 lg:aspect-3/4 overflow-hidden bg-peach/20">
        <Image
          src={member.image}
          alt={`${member.name}, ${member.role}`}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="object-cover object-top transition-transform duration-300 group-hover:scale-105"
        />
      </div>
      <div className="p-5 sm:p-6">
        <h3 className="font-heading text-xl font-semibold text-[#7BA05B]">
          {member.name}
        </h3>
        <p className="mt-1 font-sans text-sm font-semibold text-[#E85D75]">
          {member.role}
        </p>
        <p className="mt-3 font-sans text-sm leading-6 text-army-green/80">
          {member.bio}
        </p>
      </div>
    </article>
  );
}
