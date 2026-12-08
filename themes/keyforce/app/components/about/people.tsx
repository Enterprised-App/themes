import { MapPin } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { Reveal } from "../animate";
import { SectionHeading, Tag } from "../ui";

const scenes = [
	["/images/work-1.jpg", "w-[300px] md:w-[420px]", "Friday demo, New York"],
	["/images/team-4.jpg", "w-[240px] md:w-[300px]", ""],
	["/images/work-4.jpg", "w-[280px] md:w-[380px]", "Planning week, London"],
	["/images/work-5.jpg", "w-[240px] md:w-[300px]", "Remote day, Porto"],
	["/images/team-1.jpg", "w-[300px] md:w-[400px]", ""],
	["/images/work-6.jpg", "w-[260px] md:w-[340px]", "Lisbon studio"],
];

export function Life() {
	const still = useReducedMotion();
	return (
		<section className="py-16 lg:py-24">
			<div className="wrap">
				<SectionHeading
					eyebrow="Life at Keyforce"
					title="One team, three cities."
					lead="We work from New York, London and Lisbon, or from home when it suits. Twice a year everyone meets in one place to plan, build and eat well."
				/>
				<div className="mt-7 flex flex-wrap justify-center gap-x-10 gap-y-3">
					{(
						[
							["mint", "New York", "HQ since 2021"],
							["teal", "London", "Since 2024"],
							["amber", "Lisbon", "Since 2026"],
						] as const
					).map(([tone, city, since]) => (
						<Tag key={city} icon={MapPin} tone={tone}>
							{city} <span className="text-xs font-normal text-muted">{since}</span>
						</Tag>
					))}
				</div>
			</div>
			{/* The list is doubled so the loop has no seam. */}
			<div className="mt-12 overflow-hidden motion-reduce:overflow-x-auto">
				<motion.div
					className="flex w-max"
					// `transform` (not `x`) lets the browser run the loop off the main thread.
					animate={still ? undefined : { transform: ["translateX(0%)", "translateX(-50%)"] }}
					transition={{ duration: 50, repeat: Infinity, ease: "linear" }}
				>
					{[...scenes, ...scenes].map(([src, width, caption], i) => (
						<figure key={i} className={`relative mr-5 h-[240px] md:h-[320px] ${width}`} aria-hidden={i >= scenes.length}>
							<img src={src} alt="" className="size-full rounded-3xl object-cover" />
							{caption && (
								<figcaption className="absolute bottom-4 left-4 rounded-full bg-white px-3 py-1.5 text-xs font-medium">
									{caption}
								</figcaption>
							)}
						</figure>
					))}
				</motion.div>
			</div>
		</section>
	);
}

const leaders = [
	["Rowan Adair", "Co-founder & CEO", "bg-deep text-white", "Ran operations at two fast-growing startups before Keyforce."],
	["Priya Nandakumar", "Co-founder & COO", "bg-warm", "Leads delivery and makes sure every project moves its number."],
	["Tamsin Okafor", "Head of Training", "bg-accent", "Built the Keyforce Academy and its training program."],
	["Mateo Lindqvist", "Head of Engineering", "bg-hero text-white", "Leads the engineers who build and look after client workflows."],
];

export function Leadership() {
	return (
		<section className="wrap pb-16 lg:pb-24">
			<SectionHeading
				eyebrow="Leadership"
				title="The people you’ll work with."
				lead="Every client works directly with someone from this group, from the first audit call to launch day."
			/>
			<div className="mt-12 grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-4 lg:gap-x-5">
				{leaders.map(([name, role, bg, bio], i) => (
					<Reveal key={name} delay={i * 0.08}>
						<motion.div
							whileHover={{ y: -6 }}
							aria-hidden
							className={`grid aspect-[4/5] place-items-center rounded-3xl font-display text-5xl font-medium lg:text-6xl ${bg}`}
						>
							{name
								.split(" ")
								.map((part) => part[0])
								.join("")}
						</motion.div>
						<h3 className="mt-5 text-lg tracking-[-0.02em] md:text-xl">{name}</h3>
						<p className="mt-1 text-sm font-medium text-muted">{role}</p>
						<p className="mt-3 text-sm leading-[1.55] text-muted">{bio}</p>
					</Reveal>
				))}
			</div>
			<p className="mt-10 text-center text-xs text-muted">
				Placeholder content: these team members and the company history are invented. Replace them with your own.
			</p>
		</section>
	);
}
