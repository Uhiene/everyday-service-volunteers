import ContactForm from "@/components/forms/ContactForm";
import Button from "@/components/shared/Button";
import { Heading1, Heading2, Heading3 } from "@/components/shared/Heading";
import Paragraph from "@/components/shared/Paragraph";
import SectionHeading from "@/components/shared/SectionHeading";

const contactOptions = [
	{
		title: "Want To Contact Us",
		description:
			"Ask a question, share a community need or simply say hello to the ESV team.",
		buttonText: "Send a Message",
		href: "#contact-form",
		accent: "bg-peach/35",
	},
	{
		title: "Want To Collaborate",
		description:
			"Partner with us on outreach, education support, sponsorship or community programmes.",
		buttonText: "Explore Collaboration",
		href: "mailto:hello@esvvolunteers.org?subject=Collaboration",
		accent: "bg-yellow/25",
	},
	{
		title: "Want To Volunteer",
		description:
			"Join everyday people turning practical compassion into meaningful community action.",
		buttonText: "Volunteer With Us",
		href: "/volunteer",
		accent: "bg-army-green",
	},
];

export default function Page() {
	return (
		<>
			<section className="relative overflow-hidden bg-white">
				<div
					className="absolute -left-16 top-12 h-40 w-40 rounded-full bg-peach/60"
					aria-hidden="true"
				/>
				<div
					className="absolute right-0 top-14 h-32 w-32 rounded-[45%_55%_60%_40%] bg-yellow/70"
					aria-hidden="true"
				/>

				<div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 md:py-24 lg:px-8">
					<div className="max-w-3xl">
						<span className="inline-flex rounded-full bg-peach px-4 py-2 font-sans text-sm font-semibold text-army-green">
							Start a Conversation
						</span>
						<Heading1 className="mt-6">
							Contact Everyday Service Volunteers
						</Heading1>
						<Paragraph className="mt-6 max-w-2xl text-lg leading-8">
							We would love to hear from you. Reach out with questions,
							partnership ideas or a desire to serve.
						</Paragraph>
					</div>
				</div>
			</section>

			<section className="bg-peach/15">
				<div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 md:py-20 lg:px-8">
					<SectionHeading
						badge="How Can We Help?"
						title="Choose a reason to connect"
						description="Start with the option that best describes what you have in mind."
					/>

					<div className="mt-8 grid gap-6 md:grid-cols-3">
						{contactOptions.map((option) => {
							const isGreen = option.accent === "bg-army-green";

							return (
								<article
									key={option.title}
									className={`flex min-h-72 flex-col items-start rounded-3xl p-6 ${option.accent}`}
								>
									<Heading3 className={isGreen ? "text-white" : ""}>
										{option.title}
									</Heading3>
									<Paragraph
										className={`mt-4 ${isGreen ? "text-white/75" : ""}`}
									>
										{option.description}
									</Paragraph>
									<Button
										href={option.href}
										variant={isGreen ? "donate" : "outline"}
										size="md"
										className="mt-auto"
									>
										{option.buttonText}
									</Button>
								</article>
							);
						})}
					</div>
				</div>
			</section>

			<section className="bg-white" id="contact-form">
				<div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 md:py-20 lg:grid-cols-[0.75fr_1.25fr] lg:px-8">
					<div>
						<Heading2>Our Contact Details</Heading2>
						<Paragraph className="mt-4 max-w-md">
							Our team is available for general enquiries, collaboration
							conversations and volunteer support.
						</Paragraph>

						<div className="mt-8 space-y-5">
							<div className="rounded-2xl bg-peach/25 p-5">
								<Heading3>Location</Heading3>
								<Paragraph className="mt-2">Port Harcourt, Nigeria</Paragraph>
							</div>
							<div className="rounded-2xl bg-yellow/20 p-5">
								<Heading3>Email</Heading3>
								<div className="mt-2 space-y-2">
									<div>
										<p className="font-sans text-xs font-semibold text-army-green/70">
											General enquiries
										</p>
										<a
											href="mailto:info@esvvolunteers.org"
											className="block font-sans text-base text-army-green/80 hover:text-army-green"
										>
											info@esvvolunteers.org
										</a>
									</div>
									<div>
										<p className="font-sans text-xs font-semibold text-army-green/70">
											Say hello / partnerships
										</p>
										<a
											href="mailto:hello@esvvolunteers.org"
											className="block font-sans text-base text-army-green/80 hover:text-army-green"
										>
											hello@esvvolunteers.org
										</a>
									</div>
									<div>
										<p className="font-sans text-xs font-semibold text-army-green/70">
											Volunteering / careers
										</p>
										<a
											href="mailto:careers@esvvolunteers.org"
											className="block font-sans text-base text-army-green/80 hover:text-army-green"
										>
											careers@esvvolunteers.org
										</a>
									</div>
								</div>
							</div>
							<div className="rounded-2xl bg-army-green p-5">
								<Heading3 className="text-white">Phone</Heading3>
								<a
									href="tel:+2340000000000"
									className="mt-2 block font-sans text-base text-white/80 hover:text-yellow"
								>
									+234 000 000 0000
								</a>
							</div>
						</div>
					</div>

					<div className="rounded-3xl border border-army-green/10 bg-peach/10 p-6 sm:p-8">
						<Heading2>Send Us a Message</Heading2>
						<Paragraph className="mt-3">
							Complete the form and we will follow up with you as soon as
							possible.
						</Paragraph>
						<div className="mt-6">
							<ContactForm />
						</div>
					</div>
				</div>
			</section>

			<section className="bg-yellow">
				<div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-8 px-4 py-14 text-center sm:px-6 md:flex-row md:text-left lg:px-8">
					<Heading2 className="max-w-2xl">Ready to make an impact?</Heading2>
					<div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
						<Button href="/donate" variant="primary" size="lg">
							Donate
						</Button>
						<Button href="/volunteer" variant="outline" size="lg">
							Volunteer
						</Button>
					</div>
				</div>
			</section>
		</>
	);
}
