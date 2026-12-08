import { data, Link, useLoaderData, type AppLoadContext, type LoaderFunctionArgs, type MetaFunction } from "react-router";
import { Appear, Reveal, Words } from "../components/animate";
import { ProjectGrid } from "../components/project-card";
import { meta as pageMeta, underline } from "../components/ui";

export function loader({ params, context }: LoaderFunctionArgs<AppLoadContext>) {
	const all = context.store.portfolio?.projects ?? [];
	const project = all.find((p) => p.slug === params.slug);
	if (!project) throw data(null, { status: 404 });
	return { project, next: all.filter((p) => p !== project).slice(0, 2), name: context.store.name };
}

export const meta: MetaFunction<typeof loader> = ({ data }) => (data ? pageMeta(`${data.project.title} · ${data.name}`, data.project.summary ?? data.project.title) : []);

function Chapter({ number, title, body }: { number: string; title: string; body: string }) {
	return (
		<Reveal>
			<div className="grid gap-y-4 border-t border-line pt-7 md:grid-cols-[64px_320px_1fr] md:gap-x-8 md:pt-10">
				<p className="text-label">{number}</p>
				<h2 className="text-title">{title}</h2>
				<p className="text-prose max-w-[620px]">{body}</p>
			</div>
		</Reveal>
	);
}

function Picture({ src, alt }: { src: string; alt: string }) {
	return (
		<Reveal y={24}>
			<img src={src} alt={alt} className="h-65 w-full rounded-lg object-cover md:h-110 md:rounded-[10px] lg:h-150" />
		</Reveal>
	);
}

export default function ProjectPage() {
	const { project: p, next } = useLoaderData<typeof loader>();
	const facts = [["Client", p.client], ["Role", p.role], ["Year", p.year]].filter((f): f is [string, string] => !!f[1]);
	return (
		<div className="container-page pt-[51px] pb-20 md:pt-[83px] md:pb-26 lg:pt-[103px] lg:pb-[142px]">
			<Link to="/work" className={underline}>← All work</Link>
			{p.category && <p className="text-label mt-8">{p.category}</p>}
			<Words as="h1" onLoad text={p.title} className="text-hero mt-8" />
			{p.summary && <Appear delay={0.45} className="mt-8 max-w-[670px]"><p className="text-title">{p.summary}</p></Appear>}
			{facts.length > 0 && (
				<Appear delay={0.6} className="mt-16 grid gap-8 md:grid-cols-3">
					{facts.map(([label, value]) => (
						<div key={label} className="border-t border-line pt-3">
							<p className="text-label">{label}</p>
							<p className="text-small mt-3">{value}</p>
						</div>
					))}
				</Appear>
			)}
			<Reveal y={24} className="mt-14 md:mt-18 lg:mt-22">
				<img src={p.cover} alt={p.title} className="h-70 w-full rounded-lg object-cover md:h-115 md:rounded-[10px] lg:h-160" />
			</Reveal>
			<div className="mt-14 grid gap-8 md:mt-18 md:gap-12 lg:mt-24">
				{p.challenge && <Chapter number="01" title="Challenge" body={p.challenge} />}
				{p.approach && <Chapter number="02" title="Approach" body={p.approach} />}
				{p.approachImage && <Picture src={p.approachImage} alt={`${p.title}, approach`} />}
				{p.outcome && <div className="md:mt-2"><Chapter number="03" title="Outcome" body={p.outcome} /></div>}
				{p.outcomeImage && <Picture src={p.outcomeImage} alt={`${p.title}, outcome`} />}
			</div>
			{next.length > 0 && (
				<section className="pt-20 md:pt-30 lg:pt-32.5">
					<div className="flex items-end justify-between gap-4">
						<Words text="Next project" className="text-section" />
						<Link to="/work" className={underline}>All projects ↗</Link>
					</div>
					<div className="mt-10"><ProjectGrid items={next} /></div>
				</section>
			)}
		</div>
	);
}
