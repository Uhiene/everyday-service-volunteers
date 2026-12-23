import { Heading2 } from "../shared/Heading";
import SliderCard from "../shared/SliderCard";

const fallbackImage = "/esv_logo_512x512.png";

const galleryItems = [
	{
		badge: "Outreach",
		title: "Community Support",
		description:
			"Volunteers sharing care and practical support with underserved families.",
		image: "/Images/volunteers_1.jpg",
		href: "/events",
	},
	{
		badge: "Education",
		title: "Learning Support",
		description:
			"Encouraging children through learning resources and everyday guidance.",
		image: "/Images/teachinf_tech.jpg",
		href: "/events",
	},
	{
		badge: "Girls",
		title: "Pad a Girl",
		description:
			"Helping young girls access menstrual care and continue with confidence.",
		image: "/Images/menstural_pad_1.jpeg",
		href: "/events",
	},
	{
		badge: "Widows",
		title: "Feed a Widow",
		description:
			"Serving widows through food support and compassionate community care.",
		image: "/Images/foodpacks.jpg",
		href: "/events",
	},
	{
		badge: "Volunteers",
		title: "Volunteer Together",
		description:
			"Everyday people coming together to make meaningful community impact.",
		image: "/Images/happy_volunteers.jpg",
		href: "/volunteer",
	},
	{
		badge: "Community",
		title: "Acts of Kindness",
		description:
			"Small acts of service creating real change across our communities.",
		image: "/Images/cleaning_enviroment.jpg",
		href: "/about",
	},
];

export default function GallerySlider() {
	return (
		<section className="bg-peach/15">
			<div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 md:py-20 lg:px-8">
				<Heading2>Moments of Service</Heading2>

				<div className="mt-8 flex snap-x snap-mandatory gap-6 overflow-x-auto pb-4">
					{galleryItems.map((item) => (
						<SliderCard
							key={item.title}
							image={item.image || fallbackImage}
							imageAlt={item.title}
							badge={item.badge}
							title={item.title}
							description={item.description}
							buttonText="Explore"
							href={item.href}
							className="w-[82vw] shrink-0 snap-start sm:w-80 lg:w-72"
						/>
					))}
				</div>
			</div>
		</section>
	);
}
