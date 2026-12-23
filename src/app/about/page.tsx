import Button from "@/components/shared/Button";
import { Heading1, Heading2, Heading3 } from "@/components/shared/Heading";
import Paragraph from "@/components/shared/Paragraph";
import SectionHeading from "@/components/shared/SectionHeading";
import StatCard from "@/components/shared/StatCard";
import TeamCard from "@/components/TeamCard";

import team from "@/data/team";

const values = [
	{
		title: "Compassion",
		description:
			"We meet people with empathy, dignity and respect, because every person deserves to feel seen and valued.",
	},
	{
		title: "Service",
		description:
			"We turn goodwill into practical action through consistent outreach and community-led volunteer support.",
	},
	{
		title: "Integrity",
		description:
			"We act responsibly, communicate honestly and remain accountable to the communities we serve.",
	},
	{
		title: "Community",
		description:
			"We believe lasting change happens when neighbours, volunteers and local partners work together.",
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
					className="absolute right-0 top-8 h-28 w-28 rounded-[45%_55%_60%_40%] bg-yellow/70"
					aria-hidden="true"
				/>

				<div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 md:py-24 lg:px-8">
					<div className="max-w-3xl">
						<span className="inline-flex rounded-full bg-peach px-4 py-2 font-sans text-sm font-semibold text-army-green">
							About Everyday Service Volunteers
						</span>
						<Heading1 className="mt-6">About ESV</Heading1>
						<Paragraph className="mt-6 max-w-2xl text-lg leading-8">
							Everyday Service Volunteers exists to support children, girls,
							widows and families in underserved communities through practical
							care, education support and simple acts of kindness.
						</Paragraph>
					</div>
				</div>
			</section>

			<section className="bg-peach/15">
				<div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 md:py-20 lg:grid-cols-2 lg:px-8">
					<SectionHeading
						badge="Our History"
						title="Built from everyday compassion"
						description="ESV began with the belief that meaningful community change does not always require grand gestures. It starts with people choosing to serve their neighbours consistently and intentionally."
					/>

					<div className="relative overflow-hidden rounded-3xl border-8 border-yellow bg-white p-8 shadow-sm">
						<div
							className="absolute right-0 top-0 h-28 w-28 rounded-bl-full bg-peach/60"
							aria-hidden="true"
						/>
						<Heading3>From one act to a movement</Heading3>
						<Paragraph className="mt-4">
							Through outreach programmes focused on Pad a Girl, Feed a Widow,
							children support and community logistics, ESV brings volunteers
							together around clear, practical needs. Our history is still being
							written through every box delivered, every child encouraged and
							every family reached.
						</Paragraph>
					</div>
				</div>
			</section>

			<section className="bg-white">
				<div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 md:py-20 lg:px-8">
					<SectionHeading
						badge="The Need"
						title="Many lives need everyday support"
						description="The challenges faced by underserved families are often connected: limited access to resources, education support and reliable community care."
						align="center"
					/>

					<div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
						<StatCard
							value="Children"
							label="More learning support"
							description="Access to books, supplies and encouragement can open better futures."
							accent="peach"
						/>
						<StatCard
							value="Girls"
							label="More menstrual dignity"
							description="Reliable care products help girls stay confident and supported."
							accent="yellow"
						/>
						<StatCard
							value="Widows"
							label="More practical care"
							description="Food, companionship and essential support strengthen vulnerable homes."
							accent="green"
						/>
						<StatCard
							value="Families"
							label="More community connection"
							description="Local action helps families feel supported rather than forgotten."
							accent="peach"
						/>
					</div>
				</div>
			</section>

			<section className="bg-army-green">
				<div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 md:py-20 lg:px-8">
					<SectionHeading
						badge="Our Values"
						title="What we stand for"
						description="Four principles guide every ESV programme, partnership and volunteer decision."
						align="center"
						className="text-white [&>h2]:text-white [&>p]:text-white/75"
					/>

					<div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
						{values.map((value, index) => (
							<div
								key={value.title}
								className={`rounded-3xl p-6 ${
									index === 1
										? "bg-yellow text-army-green"
										: index === 2
										? "bg-peach text-army-green"
										: "bg-white text-army-green"
								}`}
							>
								<Heading3>{value.title}</Heading3>
								<Paragraph className="mt-3">{value.description}</Paragraph>
							</div>
						))}
					</div>
				</div>
			</section>

			<section className="bg-white">
				<div className="mx-auto grid max-w-7xl items-start gap-10 px-4 py-16 sm:px-6 md:py-20 lg:grid-cols-[1fr_1fr] lg:px-8">
					<SectionHeading
						badge="Our Vision"
						title="What we want"
						description="We want a stronger culture of everyday service, where compassion becomes practical and community support reaches people before they are left behind."
					/>

					<div className="grid gap-4">
						{[
							"Expand direct support for children, girls and widows.",
							"Build dependable volunteer teams across communities.",
							"Create transparent partnerships for sustainable outreach.",
							"Make it easy for more people to give, serve and participate.",
						].map((goal) => (
							<div
								key={goal}
								className="flex items-start gap-4 rounded-2xl bg-peach/25 p-5"
							>
								<span
									className="mt-1 h-3 w-3 shrink-0 rounded-full bg-yellow"
									aria-hidden="true"
								/>
								<Paragraph>{goal}</Paragraph>
							</div>
						))}
					</div>
				</div>
			</section>

			<section className="bg-white">
				<div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 md:py-20 lg:px-8">
					<SectionHeading
						badge="Meet the Team"
						title="Meet Our Team"
						description="The people bringing everyday compassion to life through community service."
						align="center"
					/>
					<div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
						{team.map((member) => (
							<TeamCard key={member.name} member={member} />
						))}
					</div>
				</div>
			</section>

			<section className="bg-yellow">
				<div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-8 px-4 py-14 text-center sm:px-6 md:flex-row md:text-left lg:px-8">
					<Heading2 className="max-w-2xl">
						Help turn compassion into action
					</Heading2>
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
