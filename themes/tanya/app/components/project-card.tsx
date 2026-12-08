import { Link } from "react-router";
import type { Project } from "../lib/site";
import { Reveal } from "./animate";

export function ProjectGrid({ items }: { items: Project[] }) {
	return (
		<div className="grid gap-x-8 gap-y-12 md:grid-cols-2 md:gap-y-18">
			{items.map((p) => (
				<Reveal key={p.slug} y={24}>
					<Link to={`/work/${p.slug}`} className="group block">
						<div className="aspect-[4/3] overflow-hidden rounded-lg md:rounded-[10px]">
							<img src={p.cover} alt={p.title} className="size-full object-cover" />
						</div>
						<div className="mt-4.5 flex items-start justify-between gap-4">
							<div>
								<h3 className="text-title">{p.title}</h3>
								{p.category && <p className="text-small mt-1.5 text-muted">{p.category}</p>}
							</div>
							{p.year && <span className="text-label">{p.year}</span>}
						</div>
					</Link>
				</Reveal>
			))}
		</div>
	);
}
