import { storeFromMatches } from "@enterprised/commerce";
import type { MetaFunction } from "react-router";
import { Appear, Reveal, Words } from "../components/animate";
import { meta as pageMeta } from "../components/ui";
import { useSite } from "../lib/site";

export const meta: MetaFunction = ({ matches }) => {
	const s = storeFromMatches(matches);
	return pageMeta(`About · ${s.name}`, s.portfolio?.about?.lead ?? s.tagline ?? s.name);
};

function Table({ title, rows, noteWidth }: { title: string; rows: string[][]; noteWidth: string }) {
	return (
		<section className="pt-18 md:pt-24 lg:pt-30">
			<div className="mb-8 flex items-end justify-between">
				<Words text={title} className="text-section" />
				<span className="text-label">(0{rows.length})</span>
			</div>
			{rows.map(([label, name, note]) => (
				<Reveal key={label}>
					<div className="flex flex-col gap-1.5 border-t border-line py-[17px] md:flex-row md:items-center md:gap-6 md:py-[21px]">
						<p className="text-label md:w-50">{label}</p>
						<h3 className="text-title md:flex-1">{name}</h3>
						<p className={`text-small text-muted md:text-right ${noteWidth}`}>{note}</p>
					</div>
				</Reveal>
			))}
		</section>
	);
}

export default function About() {
	const { store, p } = useSite();
	const a = p.about ?? {};
	const experience = (a.experience ?? []).map((e) => [e.period, e.title, e.place ?? ""]);
	const tools = (a.tools ?? []).map((t) => [t.name, t.tools, t.note ?? ""]);
	const steps = a.steps ?? [];
	return (
		<div className="container-page pt-13 pb-26 md:pt-21 md:pb-32 lg:pt-26 lg:pb-43">
			<Appear delay={0.1} y={10} duration={0.8}><p className="text-label">About</p></Appear>
			<Words as="h1" onLoad text={`Hi, I’m ${store.name.split(" ")[0]}.`} className="text-hero mt-8" />
			{a.lead && <Appear delay={0.45} className="mt-8 max-w-[620px]"><h2 className="text-title">{a.lead}</h2></Appear>}
			<div className="mt-10 grid gap-8 md:mt-14 md:gap-10 lg:mt-18 lg:grid-cols-2 lg:gap-16">
				{a.image && <Reveal y={24}><img src={a.image} alt={a.imageAlt ?? ""} className="h-80 w-full rounded-lg object-cover md:h-120 md:rounded-[10px] lg:h-140" /></Reveal>}
				<Reveal className="text-prose grid content-start gap-6 text-balance">
					{(a.paragraphs ?? []).map((t, i) => <p key={i}>{t}</p>)}
				</Reveal>
			</div>
			{experience.length > 0 && <Table title="Experience" rows={experience} noteWidth="md:w-50" />}
			{tools.length > 0 && <Table title="Tools" rows={tools} noteWidth="md:w-60" />}
			{steps.length > 0 && (
				<section className="pt-18 md:pt-24 lg:pt-30">
					<Words text="How I work" className="text-section" />
					<div className="mt-8 grid gap-8 md:grid-cols-2 lg:grid-cols-4">
						{steps.map((s, i) => (
							<Reveal key={s.title}>
								<div className="grid gap-3.5 border-t border-line pt-3.5">
									<p className="text-label">0{i + 1}</p>
									<h3 className="text-title">{s.title}</h3>
									<p className="text-small text-muted">{s.text}</p>
								</div>
							</Reveal>
						))}
					</div>
				</section>
			)}
		</div>
	);
}
