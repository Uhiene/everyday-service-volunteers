import Image from "next/image";
import Link from "next/link";
import { Heading3 } from "../shared/Heading";
import Paragraph from "../shared/Paragraph";

const quickLinks = [
	{ label: "Home", href: "/" },
	{ label: "About", href: "/about" },
	{ label: "Programmes", href: "/programmes" },
	{ label: "Donate", href: "/donate" },
	{ label: "Events", href: "/events" },
	{ label: "Blog", href: "/blog" },
	{ label: "Volunteer", href: "/volunteer" },
	{ label: "Contact", href: "/contact" },
	{ label: "Privacy", href: "/privacy" },
	{ label: "Terms", href: "/terms" },
	{ label: "Donation Policy", href: "/donation-policy" },
];

type SocialLink =
	| { label: string; href: string; icon: "facebook" | "x"; shortLabel?: never }
	| { label: string; href: string; shortLabel: string; icon?: never };

const socialLinks: SocialLink[] = [
	{
		label: "Facebook",
		icon: "facebook",
		href: "https://www.facebook.com/profile.php?id=61598172869644",
	},
	{ label: "Instagram", shortLabel: "ig", href: "https://www.instagram.com/" },
	{ label: "X", icon: "x", href: "https://x.com/esvvolunteers" },
];

function SocialIcon({ name }: { name: string }) {
	if (name === "facebook") {
		return (
			<svg viewBox="0 0 320 512" className="h-4 w-4 fill-current" aria-hidden="true">
				<path d="M279.14 288l14.22-92.66h-88.91v-60.13c0-25.35 12.42-50.06 52.24-50.06H297V6.26S260.43 0 225.36 0C152.77 0 105.3 44.38 105.3 124.72v70.62H24.62V288h80.68v224h99.2V288z" />
			</svg>
		);
	}

	if (name === "x") {
		return (
			<svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
				<path d="M18.901 1.153h3.68L14.54 10.1l9.47 12.17h-7.41l-5.8-7.58-6.64 7.58H.48l8.6-9.83L0 1.153h7.6l5.24 6.93zm-1.29 19.05h2.04L6.5 3.12H4.31z" />
			</svg>
		);
	}

	return <span className="font-sans text-xs font-bold uppercase">{name}</span>;
}

export default function Footer() {
	return (
		<footer className="bg-army-green text-white">
			<div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-2 lg:grid-cols-4 lg:px-8 lg:py-16">
				<div className="lg:col-span-1">
					<div className="inline-flex rounded-2xl bg-white p-3">
						<Image
							src="/esv_logo.svg"
							alt="Everyday Service Volunteers"
							width={180}
							height={72}
							className="h-auto w-44"
						/>
					</div>
					<Paragraph className="mt-5 max-w-xs text-white/85">
						Serving Humanity Everyday
					</Paragraph>
				</div>

				<div>
					<Heading3 className="text-white">Quick Links</Heading3>
					<ul className="mt-5 space-y-3">
						{quickLinks.map((link) => (
							<li key={link.href}>
								<Link
									href={link.href}
									className="font-sans text-sm text-white/80 transition-colors hover:text-yellow"
								>
									{link.label}
								</Link>
							</li>
						))}
					</ul>
				</div>

				<div>
					<Heading3 className="text-white">Contact</Heading3>
					<address className="mt-5 space-y-3 font-sans text-sm not-italic text-white/80">
						<p>
							<a
								href="mailto:info@esvvolunteers.org"
								className="transition-colors hover:text-yellow"
							>
								info@esvvolunteers.org
							</a>
						</p>
						<p>
							<a
								href="tel:+2340000000000"
								className="transition-colors hover:text-yellow"
							>
								+234 000 000 0000
							</a>
						</p>
						<p>Port Harcourt, Nigeria</p>
					</address>
				</div>

				<div>
					<Heading3 className="text-white">Follow Us</Heading3>
					<div className="mt-5 flex gap-3">
						{socialLinks.map((social) => (
							<a
								key={social.label}
								href={social.href}
								target="_blank"
								rel="noopener noreferrer"
								aria-label={social.label}
								className="flex h-10 w-10 items-center justify-center rounded-full border border-white/30 text-white transition-colors hover:border-yellow hover:bg-yellow hover:text-army-green"
							>
								{social.icon ? (
									<SocialIcon name={social.icon} />
								) : (
									<SocialIcon name={social.shortLabel} />
								)}
							</a>
						))}
					</div>
				</div>
			</div>

			<div className="border-t border-white/15">
				<div className="mx-auto max-w-7xl px-4 py-5 text-center sm:px-6 lg:px-8">
					<p className="font-sans text-sm text-white/75">
						© 2026 Everyday Service Volunteers
					</p>
				</div>
			</div>
		</footer>
	);
}
