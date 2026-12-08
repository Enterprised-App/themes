import { Globe, GraduationCap, Heart, Layers, MapPin } from "lucide-react";
import { motion } from "motion/react";
import { Reveal, Words } from "../animate";
import { Eyebrow, Tag } from "../ui";

export function Story() {
	return (
		<section className="wrap grid items-center gap-10 py-16 lg:grid-cols-2 lg:gap-20 lg:py-28">
			<div>
				<Eyebrow>Our story</Eyebrow>
				<Words text="We started by fixing our own busywork." className="text-h2 mt-4" />
				<Reveal delay={0.15} className="text-lead mt-5 space-y-5">
					<p>
						In 2021, Rowan and Priya were running operations at a fast-growing startup. Every week they rebuilt the same
						follow-ups, reports and handoffs by hand. So they automated them.
					</p>
					<p>
						Friends asked for the same, then their friends did. Today Keyforce is a team of 40 helping companies put AI
						to work, with clear owners, real numbers and training that sticks.
					</p>
				</Reveal>
				<Reveal delay={0.25} className="mt-8 flex items-center gap-4">
					<span className="flex -space-x-2" aria-hidden>
						<span className="grid size-11 place-items-center rounded-full border-2 border-white bg-mint text-sm font-semibold">
							RA
						</span>
						<span className="grid size-11 place-items-center rounded-full border-2 border-white bg-amber text-sm font-semibold">
							PN
						</span>
					</span>
					<div>
						<p className="text-sm font-semibold">Rowan Adair & Priya Nandakumar</p>
						<p className="text-xs text-muted">Co-founders, Keyforce (placeholder names)</p>
					</div>
				</Reveal>
			</div>
			<Reveal className="relative">
				<img
					src="/images/team-3.jpg"
					alt=""
					className="h-[380px] w-full rounded-[28px] object-cover md:h-[560px]"
				/>
				<p className="absolute bottom-3 left-3 flex items-center gap-2 rounded-xl bg-white px-3 py-2 text-[13px] font-medium shadow-md">
					<MapPin className="size-4 text-brand" />
					Our first office · Brooklyn, 2021
				</p>
			</Reveal>
		</section>
	);
}

const numbers = [
	[Layers, "mint", "1,200+", "AI workflows running in production"],
	[GraduationCap, "amber", "6,500+", "people trained to run and improve them"],
	[Globe, "teal", "12", "countries where our clients operate"],
	[Heart, "lime", "94%", "of clients renew after their first year"],
] as const;

export function Numbers() {
	return (
		<section className="panel bg-cream py-10 lg:py-14">
			<div className="wrap grid grid-cols-2 gap-y-10 lg:max-w-[1320px] lg:grid-cols-4">
				{numbers.map(([icon, tone, value, label], i) => (
					<Reveal key={value} delay={i * 0.08} className="border-line px-2 md:px-5 lg:border-l lg:first:border-l-0">
						<Tag icon={icon} tone={tone} />
						<p className="mt-4 font-display text-4xl font-semibold tracking-[-0.03em] lg:text-5xl">{value}</p>
						<p className="mt-2 text-[13px] text-muted md:text-sm">{label}</p>
					</Reveal>
				))}
			</div>
			<p className="mt-8 px-5 text-center text-xs text-muted">Illustrative figures. Replace with your own results.</p>
		</section>
	);
}

const milestones = [
	[
		"2021",
		"Two founders, one spare room",
		"Rowan and Priya automate their own operations work in Brooklyn. Three friends ask for the same setup.",
	],
	[
		"2022",
		"Training becomes half the job",
		"Clients want to run the automations themselves, so every project starts shipping with hands-on training.",
	],
	[
		"2023",
		"The Keyforce Academy opens",
		"Our training program goes public, and more than 1,000 people complete it in the first year.",
	],
	[
		"2024",
		"London studio, 25 people",
		"We open our first office outside New York and start working with teams across Europe.",
	],
	[
		"2026 · Today",
		"40 people in three cities",
		"Lisbon joins New York and London. More than 1,200 AI workflows now run for clients every day.",
	],
];

export function Timeline() {
	return (
		<section className="wrap grid items-start gap-12 py-16 lg:grid-cols-2 lg:py-24">
			<div className="lg:sticky lg:top-28">
				<Eyebrow>How we got here</Eyebrow>
				<Words text="Five years of making AI useful." className="text-h2 mt-4 max-w-[440px]" />
				<Reveal delay={0.15}>
					<p className="text-lead mt-5 max-w-[440px]">
						From two founders in a spare room to 40 people in three cities. These are the moments that shaped how we
						work.
					</p>
				</Reveal>
			</div>
			<ol>
				{milestones.map(([year, title, text], i) => {
					const last = i === milestones.length - 1;
					return (
						<li key={year} className="relative pb-10 pl-9 last:pb-0">
							<span
								className={`absolute top-1 left-0 size-3.5 rounded-full border-[3px] ${last ? "border-lime bg-teal" : "border-teal bg-white"}`}
							/>
							{!last && (
								<motion.span
									className="absolute top-6 bottom-1 left-1.5 w-0.5 origin-top bg-mint"
									initial={{ scaleY: 0 }}
									whileInView={{ scaleY: 1 }}
									viewport={{ once: true }}
									transition={{ duration: 0.8, delay: 0.2 }}
								/>
							)}
							<Reveal className={last ? "rounded-[20px] bg-accent p-6" : ""}>
								<p
									className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${last ? "bg-white" : "bg-mint"}`}
								>
									{year}
								</p>
								<h3 className="mt-3 text-xl tracking-[-0.02em]">{title}</h3>
								<p className={`mt-2 leading-[1.55] ${last ? "text-ink" : "text-muted"}`}>{text}</p>
							</Reveal>
						</li>
					);
				})}
			</ol>
		</section>
	);
}
