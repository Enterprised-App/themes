import { GraduationCap, Search, Zap } from "lucide-react";
import { Reveal } from "./animate";
import { Button, SectionHeading, Tag } from "./ui";

const people = [
	{ src: "/images/portrait-1.jpg", bg: "bg-warm", size: "h-48 md:h-56" },
	{ src: "/images/team-1.jpg", bg: "bg-deep", size: "h-56 md:h-72" },
	{ src: "/images/portrait-2.jpg", bg: "bg-accent", size: "h-48 md:h-56" },
];

/** Closing call to action shown at the bottom of most pages. */
export function Cta() {
	return (
		<section className="panel mt-8 bg-cream py-14 lg:py-20">
			<div className="wrap">
				<SectionHeading
					eyebrow="Get started"
					title="Ready to put AI to work?"
					lead="Book a free 30-minute call. We’ll map your biggest AI opportunities and show you exactly where to start."
				/>
				<div className="mt-7 text-center">
					<Button to="/contact">Book a free audit</Button>
				</div>
				<div className="mt-12 grid items-end gap-4 md:grid-cols-[1fr_2fr_1fr]">
					{people.map((p, i) => (
						<Reveal key={p.src} delay={i * 0.1} className={i === 1 ? "" : "max-md:hidden"}>
							<div className={`overflow-hidden rounded-2xl p-1.5 ${p.bg} ${p.size}`}>
								<img src={p.src} alt="" className="size-full rounded-xl object-cover" />
							</div>
						</Reveal>
					))}
				</div>
				<div className="mt-5 flex flex-wrap justify-between gap-3 border-t border-dashed border-line pt-4">
					{(
						[
							[Search, "mint", "Audit booked"],
							[Zap, "lime", "Workflow live"],
							[GraduationCap, "coral", "Team trained"],
						] as const
					).map(([icon, tone, label]) => (
						<span key={label} className="rounded-full bg-white px-3 py-1.5 shadow-sm">
							<Tag icon={icon} tone={tone}>
								{label}
							</Tag>
						</span>
					))}
				</div>
			</div>
		</section>
	);
}
