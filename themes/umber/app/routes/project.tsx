import { data, Link, useLoaderData, type AppLoadContext, type LoaderFunctionArgs, type MetaFunction } from "react-router";
import { Fade, Title, Reveal, Wipe } from "../components/animate";
import { Arrow, meta as pageMeta, Pill } from "../components/ui";

export function loader({ params, context }: LoaderFunctionArgs<AppLoadContext>) {
	const all = context.store.portfolio?.projects ?? [];
	const i = all.findIndex((p) => p.slug === params.slug);
	if (i < 0) throw data(null, { status: 404 });
	return { project: all[i], n: i + 1, next: all.length > 1 ? { ...all[(i + 1) % all.length], n: ((i + 1) % all.length) + 1 } : null, name: context.store.name };
}

export const meta: MetaFunction<typeof loader> = ({ data }) => (data ? pageMeta(`${data.project.title} · ${data.name}`, data.project.summary ?? data.project.title) : []);

function Figure({ src, caption }: { src: string; caption: string }) {
	return (
		<figure className="cell border-b border-rule py-6 md:py-8">
			<Wipe className="h-[260px] bg-[#1a1917] md:h-[460px] lg:h-[620px]"><img src={src} alt={caption} className="size-full object-cover" /></Wipe>
			<figcaption className="text-mono mt-4">{caption}</figcaption>
		</figure>
	);
}

export default function ProjectPage() {
	const { project: p, n, next } = useLoaderData<typeof loader>();
	const facts = [["Client", p.client], ["Category", p.category], ["Role", p.role], ["Year", p.year]].filter((f): f is [string, string] => !!f[1]);
	return (
		<>
			<section className="cell grid place-items-center gap-5 border-b border-rule py-20 md:py-28 lg:grid-cols-[1fr_auto_1fr] lg:gap-10 lg:py-32">
				<Fade delay={0.8} className="order-2 text-center lg:order-none lg:justify-self-end lg:text-right">{p.category && <p className="text-note">/{p.category}{p.client ? <><br />{p.client}</> : null}</p>}</Fade>
				<h1 className="text-big text-center lg:text-[128px]"><Title onLoad mode="chars" delay={0.1} parts={[{ text: p.title }]} /></h1>
				<Fade delay={0.9} className="order-3 text-center lg:order-none lg:justify-self-start lg:text-left"><p className="text-note">{p.year ? `/${p.year}` : ""}<br />Fig. {String(n).padStart(2, "0")}</p></Fade>
			</section>
			<div className="cell border-b border-rule py-6 md:py-8">
				<Fade delay={0.4}><div className="h-[300px] overflow-hidden bg-[#1a1917] md:h-[520px] lg:h-[700px]"><img src={p.cover} alt={p.title} className="size-full object-cover" /></div></Fade>
			</div>
			{facts.length > 0 && (
				<div className="grid grid-cols-2 border-b border-rule md:grid-cols-4">
					{facts.map(([label, value], i) => (
						<Reveal key={label} delay={i * 0.05} className={`cell py-6 md:py-8 ${i % 2 ? "border-l border-rule" : ""} ${i === 2 ? "border-t border-rule md:border-t-0 md:border-l" : ""} ${i === 3 ? "border-t border-rule md:border-t-0" : ""}`}>
							<p className="text-mono">{label}</p>
							<p className="mt-3 text-[16px] text-bone">{value}</p>
						</Reveal>
					))}
				</div>
			)}
			{p.summary && (
				<section className="cell grid gap-6 border-b border-rule py-14 md:py-20 lg:grid-cols-[0.4fr_1fr]">
					<p className="serif text-[22px] italic">The brief/</p>
					<Reveal><p className="text-statement max-w-[860px]">{p.summary}</p></Reveal>
				</section>
			)}
			{(p.challenge || p.approach || p.outcome) && (
				<section className="grid border-b border-rule md:grid-cols-3">
					{[["The challenge", p.challenge], ["The response", p.approach], ["The outcome", p.outcome]].filter((x): x is [string, string] => !!x[1]).map(([t, body], i) => (
						<Reveal key={t} delay={i * 0.08} className={`cell py-10 md:py-14 ${i ? "border-t border-rule md:border-t-0 md:border-l" : ""}`}>
							<h2 className="text-title">{t}</h2>
							<p className="text-body mt-5 max-w-[420px]">{body}</p>
						</Reveal>
					))}
				</section>
			)}
			{p.approachImage && <Figure src={p.approachImage} caption={`Fig. A — ${p.title}, the response`} />}
			{p.outcomeImage && <Figure src={p.outcomeImage} caption={`Fig. B — ${p.title}, in use`} />}
			{next && (
				<section aria-label="Next project">
					<div className="cell flex items-center justify-between border-b border-rule py-7 md:py-9">
						<p className="text-mono">Next project</p>
						<Link to="/work" className="text-mono hover:text-bone">All work</Link>
					</div>
					<Link to={`/work/${next.slug}`} className="group grid border-b border-rule md:grid-cols-[1fr_1fr]">
						<div className="cell flex flex-col justify-between gap-8 py-10 md:py-14">
							<p className="text-mono">{String(next.n).padStart(2, "0")} — {next.category ?? "Project"}{next.year ? ` — ${next.year}` : ""}</p>
							<div>
								<p className="text-big">{next.title}</p>
								{next.summary && <p className="text-body mt-5 max-w-[420px]">{next.summary}</p>}
								<p className="text-strong mt-8 flex items-center gap-3">View project <Arrow /></p>
							</div>
						</div>
						<div className="cell py-6 md:border-l md:border-rule md:py-8"><div className="h-[260px] overflow-hidden md:h-full md:min-h-[360px]"><img src={next.cover} alt="" className="size-full object-cover transition-transform duration-[1.4s] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]" /></div></div>
					</Link>
				</section>
			)}
			{!next && <div className="cell flex justify-center border-b border-rule py-10"><Pill to="/work">All work</Pill></div>}
		</>
	);
}
