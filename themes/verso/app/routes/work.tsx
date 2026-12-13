import { storeFromMatches } from "@enterprised/commerce";
import type { MetaFunction } from "react-router";
import { Link } from "react-router";
import { Flip, Reveal } from "../components/animate";
import { PageHead } from "../components/page-head";
import { meta as pageMeta } from "../components/ui";
import { useSite } from "../lib/site";

export const meta: MetaFunction = ({ matches }) => {
	const s = storeFromMatches(matches);
	return pageMeta(`Works · ${s.name}`, s.portfolio?.workIntro ?? `Selected projects by ${s.name}.`);
};

export default function Work() {
	const { p, projects } = useSite();
	return (
		<div className="pb-24 md:pb-32">
			<PageHead label={p.label ?? "Works"} title="Selected works." lead={p.workIntro} />
			<div className="container-page mt-14 grid gap-x-5 gap-y-14 md:mt-20 md:grid-cols-2">
				{projects.map((pr, i) => (
					<Flip key={pr.slug} delay={(i % 2) * 0.1}>
						<Link to={`/work/${pr.slug}`} className="group block">
							<div className="aspect-[4/3] overflow-hidden bg-mist">
								<img loading="lazy" decoding="async" src={pr.cover} alt={pr.title} className="size-full object-cover transition-transform duration-[1.2s] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105" />
							</div>
							<div className="mt-4 flex items-start justify-between gap-6">
								<div>
									<h2 className="text-title">{pr.title}</h2>
									{pr.summary && <p className="text-body mt-2 max-w-[420px] text-muted">{pr.summary}</p>}
								</div>
								<div className="shrink-0 text-right">
									{pr.year && <p className="font-num text-[14px] font-semibold">{pr.year}</p>}
									{pr.category && <p className="mt-1 text-[12px] font-semibold tracking-[-0.02em] text-faint uppercase">{pr.category}</p>}
								</div>
							</div>
						</Link>
					</Flip>
				))}
			</div>
		</div>
	);
}
