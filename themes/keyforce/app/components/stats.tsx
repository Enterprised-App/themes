import { Reveal } from "./animate";
import { SectionHeading } from "./ui";

const stats = [
	["38%", "Average time saved per employee each week"],
	["3.2x", "Faster turnaround on repetitive, manual work"],
	["91%", "Of trained staff still using AI weekly after 90 days"],
	["6wks", "Typical time from audit to first live automation"],
];

export function Stats() {
	return (
		<section className="wrap py-16 lg:py-24">
			<SectionHeading eyebrow="Results" title="Impact you can put in a report, not just a demo" />
			<div className="mt-10 grid grid-cols-2 gap-y-8 md:grid-cols-4">
				{stats.map(([value, label], i) => (
					<Reveal key={value} delay={i * 0.08} className="border-line px-4 text-center md:border-l md:first:border-l-0">
						<p className="font-display text-4xl font-semibold tracking-[-0.03em] lg:text-5xl">{value}</p>
						<p className="mx-auto mt-2 max-w-[170px] text-[13px] text-muted">{label}</p>
					</Reveal>
				))}
			</div>
			<p className="mt-8 text-center text-xs text-muted">Illustrative figures. Replace with your own results.</p>
		</section>
	);
}
