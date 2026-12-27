"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  getAdminNavigationLinks,
  type AdminRole,
} from "@/lib/admin/roles";

export default function AdminSidebar({
  role,
  newSubmissionsCount = 0,
}: {
  role: AdminRole | null;
  newSubmissionsCount?: number;
}) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const links = getAdminNavigationLinks(role);

  const isActive = (href: string) =>
    href === "/admin"
      ? pathname === href
      : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <>
      <div className="flex items-center justify-between border-b border-[#E5E7EB] bg-white px-5 py-3 text-[#1F2937] md:hidden">
        <Link
          href="/admin"
          className="flex items-center gap-3 font-heading text-lg font-bold text-[#1F2937]"
          onClick={() => setMobileOpen(false)}
        >
          <Image
            src="/esv_icon.svg"
            alt=""
            width={40}
            height={40}
            className="h-10 w-10"
          />
          <span>ESV Admin</span>
        </Link>
        {links.length > 0 ? (
          <button
            type="button"
            aria-expanded={mobileOpen}
            aria-controls="admin-navigation"
            onClick={() => setMobileOpen((open) => !open)}
            className="rounded-lg border border-[#2F4A2A] px-3 py-2 font-sans text-sm font-semibold text-[#2F4A2A] hover:bg-[#EAF2E6]"
          >
            {mobileOpen ? "Close menu" : "Menu"}
          </button>
        ) : null}
      </div>

      {mobileOpen ? (
        <button
          type="button"
          aria-label="Close admin navigation"
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-40 bg-[#2F4A2A]/30 md:hidden"
        />
      ) : null}

      <aside
        id="admin-navigation"
        className={`${
          mobileOpen ? "fixed inset-y-0 left-0 z-50 flex" : "hidden"
        } w-72 shrink-0 flex-col border-r border-[#E5E7EB] bg-white text-[#1F2937] shadow-xl md:sticky md:top-0 md:flex md:h-screen md:shadow-none`}
      >
        <div className="flex items-center justify-between border-b border-[#E5E7EB] px-5 py-5">
          <Link
            href="/admin"
            className="flex items-center gap-3"
            onClick={() => setMobileOpen(false)}
          >
            <Image
              src="/esv_icon.svg"
              alt=""
              width={40}
              height={40}
              className="h-10 w-10"
            />
            <span>
              <span className="block font-heading text-lg font-bold text-[#1F2937]">
                ESV Admin
              </span>
              <span className="block font-sans text-xs text-[#1F2937]/70">
                Everyday Service Volunteers
              </span>
            </span>
          </Link>
          <button
            type="button"
            aria-label="Close admin navigation"
            onClick={() => setMobileOpen(false)}
            className="rounded-lg px-2 py-1 font-sans text-sm text-[#1F2937]/70 hover:text-[#2F4A2A] md:hidden"
          >
            Close
          </button>
        </div>

        {links.length > 0 ? (
          <nav aria-label="Admin navigation" className="flex-1 overflow-y-auto p-4">
            <p className="mb-3 px-3 font-sans text-xs font-semibold uppercase tracking-wider text-[#1F2937]/60">
              Workspace
            </p>
            <ul className="space-y-1">
              {links.map(({ label, href }) => {
                const active = isActive(href);
                const accent = active
                  ? "bg-[#2F4A2A]"
                  : "bg-[#E5E7EB]";

                return (
                  <li key={href}>
                    <Link
                      href={href}
                      onClick={() => setMobileOpen(false)}
                      aria-current={active ? "page" : undefined}
                      className={`flex items-center gap-3 rounded-xl px-3 py-3 font-sans text-sm font-semibold transition-colors ${
                        active
                          ? "border-l-4 border-[#2F4A2A] bg-[#EAF2E6] pl-2 text-[#2F4A2A]"
                          : "border-l-4 border-transparent text-[#1F2937] hover:bg-[#EAF2E6] hover:text-[#2F4A2A]"
                      }`}
                    >
                      <span className={`h-2 w-2 rounded-full ${accent}`} aria-hidden="true" />
                      {label}
                      {href === "/admin/submissions" &&
                      role &&
                      (role === "admin" || role === "editor") ? (
                        <span
                          aria-label={`${newSubmissionsCount} new submissions`}
                          className="ml-auto inline-flex min-w-6 items-center justify-center rounded-full bg-[#2F4A2A] px-2 py-0.5 text-xs font-bold text-white"
                        >
                          {newSubmissionsCount > 99
                            ? "99+"
                            : newSubmissionsCount}
                        </span>
                      ) : null}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        ) : null}

        <div className="border-t border-[#E5E7EB] p-5">
          <p className="font-sans text-xs leading-5 text-[#1F2937]/70">
            Serving humanity every day.
          </p>
        </div>
      </aside>
    </>
  );
}
