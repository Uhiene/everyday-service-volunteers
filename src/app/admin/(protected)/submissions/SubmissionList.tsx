"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type {
  AdminSubmissionListItem,
  SubmissionFormType,
  SubmissionStatus,
} from "./types";

const dateFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "UTC",
});

export default function SubmissionList({
  submissions,
}: {
  submissions: AdminSubmissionListItem[];
}) {
  const [formTypeFilter, setFormTypeFilter] = useState<
    "all" | SubmissionFormType
  >("all");
  const [statusFilter, setStatusFilter] = useState<
    "all" | SubmissionStatus
  >("all");
  const [search, setSearch] = useState("");

  const filteredSubmissions = useMemo(() => {
    const query = search.trim().toLowerCase();

    return submissions.filter((submission) => {
      const matchesFormType =
        formTypeFilter === "all" || submission.form_type === formTypeFilter;
      const matchesStatus =
        statusFilter === "all" || submission.status === statusFilter;
      const matchesSearch =
        submission.full_name.toLowerCase().includes(query) ||
        submission.email.toLowerCase().includes(query);

      return matchesFormType && matchesStatus && matchesSearch;
    });
  }, [submissions, formTypeFilter, statusFilter, search]);

  return (
    <section>
      <div className="mb-6">
        <p className="mb-2 text-sm font-semibold uppercase tracking-wide text-[#1F2937]/70">
          Forms
        </p>
        <h1 className="text-3xl font-bold text-[#1F2937]">Submissions</h1>
      </div>

      <div className="mb-5 grid gap-4 sm:grid-cols-3">
        <div>
          <label
            htmlFor="submission-search"
            className="mb-1.5 block text-sm font-semibold text-[#1F2937]"
          >
            Search name or email
          </label>
          <input
            id="submission-search"
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search submissions"
            className="w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-2.5 text-[#1F2937] placeholder:text-[#1F2937]/50 focus:border-[#2F4A2A] focus:outline-none focus:ring-2 focus:ring-[#EAF2E6]"
          />
        </div>
        <div>
          <label
            htmlFor="submission-type"
            className="mb-1.5 block text-sm font-semibold text-[#1F2937]"
          >
            Form type
          </label>
          <select
            id="submission-type"
            value={formTypeFilter}
            onChange={(event) => {
              const value = event.target.value;
              if (value === "all" || value === "contact" || value === "volunteer") {
                setFormTypeFilter(value);
              }
            }}
            className="w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-2.5 text-[#1F2937] focus:border-[#2F4A2A] focus:outline-none focus:ring-2 focus:ring-[#EAF2E6]"
          >
            <option value="all">All</option>
            <option value="contact">Contact</option>
            <option value="volunteer">Volunteer</option>
          </select>
        </div>
        <div>
          <label
            htmlFor="submission-status"
            className="mb-1.5 block text-sm font-semibold text-[#1F2937]"
          >
            Status
          </label>
          <select
            id="submission-status"
            value={statusFilter}
            onChange={(event) => {
              const value = event.target.value;
              if (
                value === "all" ||
                value === "new" ||
                value === "read" ||
                value === "replied" ||
                value === "archived"
              ) {
                setStatusFilter(value);
              }
            }}
            className="w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-2.5 text-[#1F2937] focus:border-[#2F4A2A] focus:outline-none focus:ring-2 focus:ring-[#EAF2E6]"
          >
            <option value="all">All statuses</option>
            <option value="new">New</option>
            <option value="read">Read</option>
            <option value="replied">Replied</option>
            <option value="archived">Archived</option>
          </select>
        </div>
      </div>

      {submissions.length === 0 ? (
        <div className="rounded-2xl border border-[#E5E7EB] bg-white p-8 text-center">
          <p className="font-semibold text-[#1F2937]">No submissions yet</p>
          <p className="mt-2 text-sm text-[#1F2937]/70">
            Contact and volunteer form submissions will appear here.
          </p>
        </div>
      ) : filteredSubmissions.length === 0 ? (
        <p className="rounded-xl border border-[#E5E7EB] bg-white p-6 text-center text-[#1F2937]/75">
          No submissions match these filters.
        </p>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[#E5E7EB] bg-white">
          <table className="w-full min-w-[900px] border-collapse text-left">
            <thead className="bg-[#F9FAFB] text-sm text-[#1F2937]">
              <tr>
                <th scope="col" className="px-5 py-3 font-semibold">
                  Date
                </th>
                <th scope="col" className="px-5 py-3 font-semibold">
                  Type
                </th>
                <th scope="col" className="px-5 py-3 font-semibold">
                  Name and email
                </th>
                <th scope="col" className="px-5 py-3 font-semibold">
                  Subject / message preview
                </th>
                <th scope="col" className="px-5 py-3 font-semibold">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E7EB]">
              {filteredSubmissions.map((submission) => (
                <tr
                  key={submission.id}
                  className={
                    submission.status === "new"
                      ? "bg-[#EAF2E6]/50"
                      : "bg-white"
                  }
                >
                  <td className="whitespace-nowrap px-5 py-4 text-sm text-[#1F2937]/75">
                    {dateFormatter.format(new Date(submission.created_at))}
                  </td>
                  <td className="px-5 py-4">
                    <span
                      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                        submission.form_type === "contact"
                          ? "bg-[#EAF2E6] text-[#2F4A2A]"
                          : "bg-[#FFD93D]/40 text-[#1F2937]"
                      }`}
                    >
                      {submission.form_type === "contact"
                        ? "Contact"
                        : "Volunteer"}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <Link
                      href={`/admin/submissions/${encodeURIComponent(submission.id)}`}
                      className="font-semibold text-[#1F2937] hover:text-[#2F4A2A]"
                    >
                      {submission.full_name}
                    </Link>
                    <p className="mt-1 text-sm text-[#1F2937]/70">
                      {submission.email}
                    </p>
                  </td>
                  <td className="max-w-sm px-5 py-4">
                    <Link
                      href={`/admin/submissions/${encodeURIComponent(submission.id)}`}
                      className="block"
                    >
                      {submission.subject ? (
                        <span className="block font-semibold text-[#1F2937]">
                          {submission.subject}
                        </span>
                      ) : null}
                      <span className="mt-1 block line-clamp-2 text-sm text-[#1F2937]/75">
                        {submission.message || "No message provided"}
                      </span>
                    </Link>
                  </td>
                  <td className="px-5 py-4">
                    <span
                      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                        submission.status === "new"
                          ? "bg-[#2F4A2A] text-white"
                          : "bg-[#E5E7EB] text-[#1F2937]"
                      }`}
                    >
                      {submission.status[0].toUpperCase()}
                      {submission.status.slice(1)}
                    </span>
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
