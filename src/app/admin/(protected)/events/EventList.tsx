"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import DeleteEventButton from "./DeleteEventButton";
import type { AdminEventListItem, EventStatus } from "./types";

const dateFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

function formatEventDateRange(event: AdminEventListItem) {
  const start = dateFormatter.format(new Date(event.event_date));

  return event.end_date
    ? `${start} – ${dateFormatter.format(new Date(event.end_date))}`
    : start;
}

export default function EventList({
  events,
  canDelete,
}: {
  events: AdminEventListItem[];
  canDelete: boolean;
}) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | EventStatus>("all");
  const filteredEvents = useMemo(() => {
    const query = search.trim().toLowerCase();

    return events.filter((event) => {
      const matchesTitle = event.title.toLowerCase().includes(query);
      const matchesStatus =
        statusFilter === "all" || event.status === statusFilter;
      return matchesTitle && matchesStatus;
    });
  }, [events, search, statusFilter]);

  return (
    <section>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-2 text-sm font-semibold uppercase tracking-wide text-[#1F2937]/70">
            Community
          </p>
          <h1 className="text-3xl font-bold text-[#1F2937]">Events</h1>
        </div>
        <Link
          href="/admin/events/new"
          className="inline-flex w-fit items-center justify-center rounded-lg bg-[#2F4A2A] px-4 py-2.5 font-semibold text-white hover:bg-[#22371F]"
        >
          New Event
        </Link>
      </div>

      {events.length === 0 ? (
        <div className="rounded-2xl border border-[#E5E7EB] bg-white p-8 text-center">
          <p className="font-semibold text-[#1F2937]">No events yet</p>
          <p className="mt-2 text-sm text-[#1F2937]/70">
            Create an event to get started.
          </p>
        </div>
      ) : (
        <>
          <div className="mb-5 grid gap-4 sm:grid-cols-[minmax(0,1fr)_12rem]">
            <div>
              <label
                htmlFor="event-search"
                className="mb-1.5 block text-sm font-semibold text-[#1F2937]"
              >
                Search by title
              </label>
              <input
                id="event-search"
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search events"
                className="w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-2.5 text-[#1F2937] placeholder:text-[#1F2937]/50 focus:border-[#2F4A2A] focus:outline-none focus:ring-2 focus:ring-[#EAF2E6]"
              />
            </div>
            <div>
              <label
                htmlFor="event-status"
                className="mb-1.5 block text-sm font-semibold text-[#1F2937]"
              >
                Filter by status
              </label>
              <select
                id="event-status"
                value={statusFilter}
                onChange={(event) => {
                  const value = event.target.value;
                  if (
                    value === "all" ||
                    value === "draft" ||
                    value === "published"
                  ) {
                    setStatusFilter(value);
                  }
                }}
                className="w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-2.5 text-[#1F2937] focus:border-[#2F4A2A] focus:outline-none focus:ring-2 focus:ring-[#EAF2E6]"
              >
                <option value="all">All statuses</option>
                <option value="draft">Draft</option>
                <option value="published">Published</option>
              </select>
            </div>
          </div>

          {filteredEvents.length === 0 ? (
            <p className="rounded-xl border border-[#E5E7EB] bg-white p-6 text-center text-[#1F2937]/75">
              No events match your search.
            </p>
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-[#E5E7EB] bg-white">
              <table className="w-full min-w-[780px] border-collapse text-left">
                <thead className="bg-[#F9FAFB] text-sm text-[#1F2937]">
                  <tr>
                    <th scope="col" className="px-5 py-3 font-semibold">
                      Title
                    </th>
                    <th scope="col" className="px-5 py-3 font-semibold">
                      Date
                    </th>
                    <th scope="col" className="px-5 py-3 font-semibold">
                      Location
                    </th>
                    <th scope="col" className="px-5 py-3 font-semibold">
                      Status
                    </th>
                    <th scope="col" className="px-5 py-3 font-semibold">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E7EB]">
                  {filteredEvents.map((event) => (
                    <tr key={event.id}>
                      <td className="px-5 py-4">
                        <Link
                          href={`/admin/events/${encodeURIComponent(event.id)}/edit`}
                          className="font-semibold text-[#1F2937] underline decoration-transparent underline-offset-4 hover:text-[#2F4A2A] hover:decoration-[#2F4A2A]"
                        >
                          {event.title}
                        </Link>
                      </td>
                      <td className="px-5 py-4 text-sm text-[#1F2937]/80">
                        {formatEventDateRange(event)}
                      </td>
                      <td className="px-5 py-4 text-sm text-[#1F2937]/80">
                        {event.location}
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                            event.status === "published"
                              ? "bg-[#2F4A2A] text-white"
                              : "bg-[#E5E7EB] text-[#1F2937]"
                          }`}
                        >
                          {event.status === "published"
                            ? "Published"
                            : "Draft"}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          <Link
                            href={`/admin/events/${encodeURIComponent(event.id)}/edit`}
                            className="rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm font-semibold text-[#1F2937] hover:bg-[#F9FAFB]"
                          >
                            Edit
                          </Link>
                          {canDelete ? (
                            <DeleteEventButton
                              eventId={event.id}
                              eventTitle={event.title}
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
        </>
      )}
    </section>
  );
}
