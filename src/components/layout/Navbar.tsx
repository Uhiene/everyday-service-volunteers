"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import Button from "../shared/Button";

const navLinks = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Donate", href: "/donate" },
  { label: "Events", href: "/events" },
  { label: "Blog", href: "/blog" },
  { label: "Volunteer", href: "/volunteer" },
  { label: "Contact", href: "/contact" },
];

export default function Navbar() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <header className="sticky top-0 z-50 bg-white shadow-sm">
      <nav className="mx-auto flex min-h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8" aria-label="Main navigation">
        <Link
          href="/"
          className="flex items-center gap-3 text-army-green"
          onClick={() => setMenuOpen(false)}
        >
          <Image src="/esv_icon.svg" alt="Everyday Service Volunteers icon" width={44} height={44} priority />
          <span className="flex flex-col">
            <span className="font-heading text-2xl font-bold leading-none">ESV</span>
            <span className="mt-1 font-sans text-[10px] font-semibold leading-tight sm:text-xs">
              Everyday Service Volunteers
            </span>
          </span>
        </Link>

        <div className="hidden items-center gap-7 lg:flex">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`relative py-2 font-sans text-sm font-semibold transition-colors hover:text-army-green ${
                isActive(link.href)
                  ? "after:absolute after:inset-x-0 after:-bottom-1 after:h-1 after:rounded-full after:bg-yellow"
                  : "text-army-green/75"
              }`}
              aria-current={isActive(link.href) ? "page" : undefined}
            >
              {link.label}
            </Link>
          ))}
        </div>

        <div className="hidden lg:block">
          <Button href="/donate?openDonation=1" variant="donate" size="sm">
            Donate
          </Button>
        </div>

        <button
          type="button"
          className="flex h-11 w-11 items-center justify-center rounded-full border border-army-green/20 text-army-green lg:hidden"
          aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span className="relative block h-5 w-6" aria-hidden="true">
            <span className={`absolute left-0 h-0.5 w-6 rounded-full bg-current transition-transform ${menuOpen ? "top-2 rotate-45" : "top-1"}`} />
            <span className={`absolute left-0 top-2 h-0.5 w-6 rounded-full bg-current transition-opacity ${menuOpen ? "opacity-0" : "opacity-100"}`} />
            <span className={`absolute left-0 h-0.5 w-6 rounded-full bg-current transition-transform ${menuOpen ? "top-2 -rotate-45" : "top-3.5"}`} />
          </span>
        </button>
      </nav>

      {menuOpen ? (
        <div className="border-t border-army-green/10 bg-white px-4 py-5 lg:hidden">
          <div className="mx-auto flex max-w-7xl flex-col gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className={`rounded-xl px-4 py-3 font-sans text-sm font-semibold ${
                  isActive(link.href) ? "bg-yellow/25 text-army-green" : "text-army-green/75"
                }`}
                aria-current={isActive(link.href) ? "page" : undefined}
              >
                {link.label}
              </Link>
            ))}
            <Button href="/donate?openDonation=1" variant="donate" size="md" className="mt-3 w-full">
              Donate
            </Button>
          </div>
        </div>
      ) : null}
    </header>
  );
}
