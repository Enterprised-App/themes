import { motion } from "motion/react";
import { data, Link, useLoaderData, type AppLoadContext, type LoaderFunctionArgs, type MetaFunction } from "react-router";
import { Backdrop, Reveal, Rise, Zoom, spring } from "../components/animate";
import { Button, fit, meta as pageMeta } from "../components/ui";

export function loader({ params, context }: LoaderFunctionArgs<AppLoadContext>) {
	const all = context.store.portfolio?.projects ?? [];
	const i = all.findIndex((p) => p.slug === params.slug);
	if (i < 0) throw data(null, { status: 404 });
	return { project: all[i], next: all.length > 1 ? all[(i + 1) % all.length] : null, name: context.store.name };
}

export const meta: MetaFunction<typeof loader> = ({ data }) => (data ? pageMeta(`${data.project.title} · ${data.name}`, data.project.summary ?? data.project.title) : []);

function Chapter({ number, title, body }: { number: string; title: string; body: string }) {
	return (
		<Reveal>
			<div className="grid gap-4 border-t border-black/10 pt-6 md:grid-cols-[1fr_1fr_2fr] md:gap-8 md:pt-8">
				<p className="font-num text-[14px] font-semibold text-muted">{number}</p>
				<h2 className="text-title">{title}</h2>
				<p className="text-body max-w-[620px] text-muted md:text-[17px] md:leading-[1.4]">{body}</p>
			</div>
		</Reveal>
	);
}

function Picture({ src, alt }: { src: string; alt: string }) {
	return (
		<Reveal>
			<Zoom src={src} alt={alt} className="h-70 bg-mist md:h-130 lg:h-170" />
		</Reveal>
	);
}

export default function ProjectPage() {
	const { project: p, next } = useLoaderData<typeof loader>();
	const facts = [["Client", p.client], ["Role", p.role], ["Category", p.category], ["Year", p.year]].filter((f): f is [string, string] => !!f[1]);
	return (
		<>
			<section className="grain relative flex h-svh min-h-[600px] flex-col overflow-hidden bg-ink text-paper">
				<motion.img src={p.cover} alt={p.title} className="absolute inset-0 size-full object-cover" initial={{ opacity: 0, scale: 1.2 }} animate={{ opacity: 1, scale: 1 }} transition={{ ...spring, delay: 0.1 }} />
				<div className="absolute inset-0 bg-black/40" />
				<div className="relative container-page mt-auto pb-20 md:pb-12">
					<Rise y={30} delay={0.4} className="flex justify-between text-[12px] font-semibold tracking-[-0.02em] uppercase md:text-[14px]">
						<span>{p.category ?? "Project"}</span>
						{p.year && <span className="font-num">{p.year}</span>}
					</Rise>
					<Rise y={200} delay={0.5}>
						<h1 className="serif mt-4 leading-[0.95] tracking-[-0.06em] text-balance" style={fit(p.title, 13)}>{p.title}</h1>
					</Rise>
				</div>
			</section>

			<div className="container-page py-20 md:py-28">
				{facts.length > 0 && (
					<Reveal className="grid grid-cols-2 gap-6 md:grid-cols-4">
						{facts.map(([label, value]) => (
							<div key={label} className="border-t border-black pt-3">
								<p className="text-[12px] font-semibold tracking-[-0.02em] text-faint uppercase">{label}</p>
								<p className="mt-2 text-[17px] font-semibold tracking-[-0.03em]">{value}</p>
							</div>
						))}
					</Reveal>
				)}
				{p.summary && <Reveal className="mt-16 md:mt-24"><p className="text-statement max-w-[1000px]">{p.summary}</p></Reveal>}
				<div className="mt-16 grid gap-10 md:mt-24 md:gap-16">
					{p.challenge && <Chapter number="001" title="Challenge" body={p.challenge} />}
					{p.approach && <Chapter number="002" title="Approach" body={p.approach} />}
					{p.approachImage && <Picture src={p.approachImage} alt={`${p.title}, approach`} />}
					{p.outcome && <Chapter number="003" title="Outcome" body={p.outcome} />}
					{p.outcomeImage && <Picture src={p.outcomeImage} alt={`${p.title}, outcome`} />}
				</div>
				<div className="mt-16 flex flex-wrap gap-3 md:mt-24">
					<Button to="/work" look="outlineDark">All works</Button>
					<Button to="/contact">Start a project</Button>
				</div>
			</div>

			{next && (
				<Link to={`/work/${next.slug}`} className="group relative flex h-[70svh] min-h-[460px] flex-col items-center justify-center overflow-hidden bg-ink text-paper">
					<Backdrop src={next.cover} className="absolute inset-0 size-full opacity-70 transition-transform duration-[1.4s] group-hover:scale-110" />
					<p className="relative text-[12px] font-semibold tracking-[-0.02em] uppercase md:text-[14px]">Next project</p>
					<p className="serif relative mt-3 px-5 text-center leading-[0.95] tracking-[-0.06em]" style={fit(next.title, 12)}>{next.title}</p>
				</Link>
			)}
		</>
	);
}
