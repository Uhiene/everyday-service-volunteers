import Link from "next/link";
import ContentCoverImage from "@/components/shared/ContentCoverImage";
import DeleteProgrammeButton from "./DeleteProgrammeButton";
import type { AdminProgrammeListItem } from "./types";

export default function ProgrammeList({
  programmes,
  canDelete,
}: {
  programmes: AdminProgrammeListItem[];
  canDelete: boolean;
}) {
  return (
    <section>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-2 text-sm font-semibold uppercase tracking-wide text-[#1F2937]/70">
            Community
          </p>
          <h1 className="text-3xl font-bold text-[#1F2937]">Programmes</h1>
        </div>
        <Link
          href="/admin/programmes/new"
          className="inline-flex w-fit items-center justify-center rounded-lg bg-[#2F4A2A] px-4 py-2.5 font-semibold text-white hover:bg-[#22371F]"
        >
          New Programme
        </Link>
      </div>

      {programmes.length === 0 ? (
        <div className="rounded-2xl border border-[#E5E7EB] bg-white p-8 text-center">
          <p className="font-semibold text-[#1F2937]">No programmes yet</p>
          <p className="mt-2 text-sm text-[#1F2937]/70">
            Create a programme to get started.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[#E5E7EB] bg-white">
          <table className="w-full min-w-[700px] border-collapse text-left">
            <thead className="bg-[#F9FAFB] text-sm text-[#1F2937]">
              <tr>
                <th scope="col" className="px-5 py-3 font-semibold">
                  Image
                </th>
                <th scope="col" className="px-5 py-3 font-semibold">
                  Title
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
              {programmes.map((programme) => (
                <tr key={programme.id}>
                  <td className="w-36 px-5 py-4">
                    <div className="w-28 overflow-hidden rounded-lg">
                      <ContentCoverImage
                        src={programme.cover_image_url}
                        alt={programme.title}
                        sizes="112px"
                        fallbackLabel="ESV"
                      />
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    <Link
                      href={`/admin/programmes/${encodeURIComponent(programme.id)}/edit`}
                      className="font-semibold text-[#1F2937] underline decoration-transparent underline-offset-4 hover:text-[#2F4A2A] hover:decoration-[#2F4A2A]"
                    >
                      {programme.title}
                    </Link>
                  </td>
                  <td className="px-5 py-4">
                    <span
                      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                        programme.status === "published"
                          ? "bg-[#2F4A2A] text-white"
                          : "bg-[#E5E7EB] text-[#1F2937]"
                      }`}
                    >
                      {programme.status === "published"
                        ? "Published"
                        : "Draft"}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-sm text-[#1F2937]/80">
                    {programme.sort_order}
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2">
                      <Link
                        href={`/admin/programmes/${encodeURIComponent(programme.id)}/edit`}
                        className="rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm font-semibold text-[#1F2937] hover:bg-[#F9FAFB]"
                      >
                        Edit
                      </Link>
                      {canDelete ? (
                        <DeleteProgrammeButton
                          programmeId={programme.id}
                          programmeTitle={programme.title}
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
