import { Link } from "react-router";
import type { Project } from "../lib/site";
import { cascade, Clip, Reveal } from "./animate";
import { Arrow } from "./ui";

function Card({ project, n, delay }: { project: Project; n: number; delay: number }) {
	return (
		<Link to={`/work/${project.slug}`} className="group block">
			<div className="overflow-hidden">
				<Clip src={project.cover} alt={project.title} delay={delay} className="h-[240px] bg-[#1a1917] transition-transform duration-[1.4s] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03] md:h-[300px] lg:h-[380px]" />
			</div>
			<Reveal delay={delay + cascade[2]} y={12} className="mt-5 flex items-baseline justify-between gap-4">
				<div className="flex items-baseline gap-3 md:gap-4">
					<span className="text-mono">{String(n).padStart(2, "0")}</span>
					<h3 className="text-title">{project.title}</h3>
				</div>
				{project.category && <span className="flex shrink-0 items-center gap-3 text-body"><span className="hidden md:inline">{project.category}</span><Arrow /></span>}
			</Reveal>
		</Link>
	);
}

/** Projects two to a row, the wide one swapping sides each row, with hairlines between. */
export function WorksGrid({ items }: { items: Project[] }) {
	const rows: Project[][] = [];
	for (let i = 0; i < items.length; i += 2) rows.push(items.slice(i, i + 2));
	return (
		<div>
			{rows.map((row, r) => (
				<div key={r} className={`grid border-b border-rule ${row.length === 2 ? (r % 2 ? "md:grid-cols-[0.7fr_1fr]" : "md:grid-cols-[1fr_0.7fr]") : ""}`}>
					{row.map((pr, k) => (
						<div key={pr.slug} className={`cell py-6 md:py-8 ${k ? "border-t border-rule md:border-t-0 md:border-l" : ""}`}>
							<Card project={pr} n={r * 2 + k + 1} delay={k * 0.12} />
						</div>
					))}
				</div>
			))}
		</div>
	);
}
