import Link from "next/link";
import DeleteTeamMemberButton from "./DeleteTeamMemberButton";
import type { AdminTeamMemberListItem } from "./types";
import TeamPhoto from "@/components/team/TeamPhoto";

export default function TeamMemberList({
  members,
  canDelete,
}: {
  members: AdminTeamMemberListItem[];
  canDelete: boolean;
}) {
  return (
    <section>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-2 text-sm font-semibold uppercase tracking-wide text-[#1F2937]/70">
            Organisation
          </p>
          <h1 className="text-3xl font-bold text-[#1F2937]">Team</h1>
        </div>
        <Link
          href="/admin/team/new"
          className="inline-flex w-fit items-center justify-center rounded-lg bg-[#2F4A2A] px-4 py-2.5 font-semibold text-white hover:bg-[#22371F]"
        >
          New Team Member
        </Link>
      </div>

      {members.length === 0 ? (
        <div className="rounded-2xl border border-[#E5E7EB] bg-white p-8 text-center">
          <p className="font-semibold text-[#1F2937]">No team members yet</p>
          <p className="mt-2 text-sm text-[#1F2937]/70">
            Add a team member to get started.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[#E5E7EB] bg-white">
          <table className="w-full min-w-[820px] border-collapse text-left">
            <thead className="bg-[#F9FAFB] text-sm text-[#1F2937]">
              <tr>
                <th scope="col" className="px-5 py-3 font-semibold">
                  Photo
                </th>
                <th scope="col" className="px-5 py-3 font-semibold">
                  Name
                </th>
                <th scope="col" className="px-5 py-3 font-semibold">
                  Role title
                </th>
                <th scope="col" className="px-5 py-3 font-semibold">
                  Status
                </th>
                <th scope="col" className="px-5 py-3 font-semibold">
                  Sort order
                </th>
                <th scope="col" className="px-5 py-3 font-semibold">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E7EB]">
              {members.map((member) => (
                <tr key={member.id}>
                  <td className="px-5 py-4">
                    <TeamPhoto
                      src={member.photo_url}
                      fullName={member.full_name}
                      alt={`${member.full_name}, ${member.role_title}`}
                      sizes="64px"
                      className="h-16 w-16 rounded-full"
                    />
                  </td>
                  <td className="px-5 py-4">
                    <Link
                      href={`/admin/team/${encodeURIComponent(member.id)}/edit`}
                      className="font-semibold text-[#1F2937] underline decoration-transparent underline-offset-4 hover:text-[#2F4A2A] hover:decoration-[#2F4A2A]"
                    >
                      {member.full_name}
                    </Link>
                  </td>
                  <td className="px-5 py-4 text-sm text-[#1F2937]/80">
                    {member.role_title}
                  </td>
                  <td className="px-5 py-4">
                    <span
                      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                        member.status === "published"
                          ? "bg-[#2F4A2A] text-white"
                          : "bg-[#E5E7EB] text-[#1F2937]"
                      }`}
                    >
                      {member.status === "published" ? "Published" : "Draft"}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-sm text-[#1F2937]/80">
                    {member.sort_order}
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2">
                      <Link
                        href={`/admin/team/${encodeURIComponent(member.id)}/edit`}
                        className="rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm font-semibold text-[#1F2937] hover:bg-[#F9FAFB]"
                      >
                        Edit
                      </Link>
                      {canDelete ? (
                        <DeleteTeamMemberButton
                          memberId={member.id}
                          fullName={member.full_name}
                        />
                      ) : null}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
