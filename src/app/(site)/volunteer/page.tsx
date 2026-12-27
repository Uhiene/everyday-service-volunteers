import VolunteerForm from "@/components/forms/VolunteerForm";
import Button from "@/components/shared/Button";
import { Heading1, Heading2, Heading3 } from "@/components/shared/Heading";
import Paragraph from "@/components/shared/Paragraph";
import SectionHeading from "@/components/shared/SectionHeading";

const whyVolunteer = [
	{
		title: "Serve with purpose",
		description:
			"Use your time and talents on practical projects that directly support children, girls, widows and families.",
	},
	{
		title: "Meet your community",
		description:
			"Build meaningful connections with neighbours, organisers and everyday people committed to positive change.",
	},
	{
		title: "Grow your skills",
		description:
			"Develop teamwork, communication, leadership and event experience while giving something valuable back.",
	},
];

const criteria = [
	"Willing to serve with respect and humility",
	"Able to follow outreach instructions and team plans",
	"Committed to safeguarding children and vulnerable people",
	"Available to attend a briefing before selected activities",
];

const checklist = [
	"I believe small acts of service can create real change.",
	"I can communicate respectfully with people from different backgrounds.",
	"I am willing to arrive prepared and work as part of a team.",
	"I understand that some tasks may require flexibility or physical effort.",
	"I am ready to protect the dignity and privacy of community members.",
];

export default function Page() {
	return (
		<>
			<section className="relative overflow-hidden bg-white">
				<div
					className="absolute -left-16 top-12 h-44 w-44 rounded-full bg-peach/60"
					aria-hidden="true"
				/>
				<div
					className="absolute right-0 top-16 h-32 w-32 rounded-[45%_55%_60%_40%] bg-yellow/75"
					aria-hidden="true"
				/>

				<div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 md:py-24 lg:px-8">
					<div className="max-w-3xl">
						<span className="inline-flex rounded-full bg-yellow px-4 py-2 font-sans text-sm font-semibold text-army-green">
							Join the ESV team
						</span>
						<Heading1 className="mt-6">Volunteer With Us</Heading1>
						<Paragraph className="mt-6 max-w-2xl text-lg leading-8">
							Bring your time, skills and heart to community programmes that
							support children, girls, widows and families across underserved
							communities.
						</Paragraph>
						<Button
							href="#volunteer-form"
							variant="primary"
							size="lg"
							className="mt-8"
						>
							Apply to Volunteer
						</Button>
					</div>
				</div>
			</section>

			<section className="bg-peach/15">
				<div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 md:py-20 lg:px-8">
					<SectionHeading
						badge="Why Volunteer"
						title="Give your time. Create impact."
						description="Volunteering with ESV is an opportunity to serve people directly while growing alongside a caring community."
					/>

					<div className="mt-8 grid gap-6 md:grid-cols-3">
						{whyVolunteer.map((item, index) => (
							<article
								key={item.title}
								className={`rounded-3xl p-6 ${
									index === 1
										? "bg-yellow"
										: index === 2
										? "bg-army-green"
										: "bg-white"
								}`}
							>
								<Heading3 className={index === 2 ? "text-white" : ""}>
									{item.title}
								</Heading3>
								<Paragraph
									className={`mt-4 ${
										index === 2 ? "text-white/75" : ""
									}`}
								>
									{item.description}
								</Paragraph>
							</article>
						))}
					</div>
				</div>
			</section>

			<section className="bg-white">
				<div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 md:py-20 lg:grid-cols-2 lg:px-8">
					<div>
						<SectionHeading
							badge="Next Outreach"
							title="Our Next Outreach"
							description="The next ESV outreach is coming soon. Volunteer roles may include event setup, registration, community visits, logistics and family support."
						/>
						<div className="mt-6 inline-flex rounded-2xl bg-yellow px-5 py-4">
							<Paragraph className="font-semibold">
								Coming Soon • Port Harcourt, Nigeria
							</Paragraph>
						</div>
					</div>

					<div className="rounded-3xl border-8 border-peach bg-army-green p-8">
						<Heading2 className="text-white">
							Community volunteers needed
						</Heading2>
						<Paragraph className="mt-4 text-white/75">
							Roles are confirmed after applications are reviewed, availability is
							checked and an outreach briefing is completed.
						</Paragraph>
						<Button
							href="#volunteer-form"
							variant="donate"
							size="md"
							className="mt-6"
						>
							Join the Team
						</Button>
					</div>
				</div>
			</section>

			<section className="bg-army-green">
				<div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 md:py-20 lg:grid-cols-2 lg:px-8">
					<SectionHeading
						badge="Our Criteria"
						title="What we ask of volunteers"
						description="ESV volunteers help us serve safely, consistently and with dignity."
						className="text-white [&>h2]:text-white [&>p]:text-white/75"
					/>

					<div className="grid gap-4">
						{criteria.map((item) => (
							<div
								key={item}
								className="flex items-start gap-4 rounded-2xl bg-white p-5"
							>
								<span
									className="mt-1 h-3 w-3 shrink-0 rounded-full bg-yellow"
									aria-hidden="true"
								/>
								<Paragraph>{item}</Paragraph>
							</div>
						))}
					</div>
				</div>
			</section>

			<section className="bg-peach/15">
				<div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 md:py-20 lg:grid-cols-[0.8fr_1.2fr] lg:px-8">
					<SectionHeading
						badge="Self Check"
						title="Are You Fit For This?"
						description="If these statements reflect you, you may be ready to take the next step."
					/>

					<div className="grid gap-3">
						{checklist.map((item) => (
							<div
								key={item}
								className="flex items-start gap-4 rounded-2xl bg-white p-5"
							>
								<span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-yellow font-sans text-sm font-bold text-army-green">
									✓
								</span>
								<Paragraph>{item}</Paragraph>
							</div>
						))}
					</div>
				</div>
			</section>

			<section className="bg-white" id="volunteer-form">
				<div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 md:py-20 lg:grid-cols-[0.75fr_1.25fr] lg:px-8">
					<div>
						<SectionHeading
							badge="Volunteer Application"
							title="Tell us how you can help"
							description="Share a few details about yourself and the skills or time you can offer."
						/>
					</div>

					<div className="rounded-3xl border border-army-green/10 bg-peach/10 p-6 sm:p-8">
						<VolunteerForm />
					</div>
				</div>
			</section>

			<section className="bg-yellow">
				<div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-8 px-4 py-14 text-center sm:px-6 md:flex-row md:text-left lg:px-8">
					<Heading2 className="max-w-2xl">
						Your next act of service can start here
					</Heading2>
					<Button href="/donate" variant="primary" size="lg">
						Support the Outreach
					</Button>
				</div>
			</section>
		</>
	);
}
