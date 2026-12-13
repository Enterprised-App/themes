import { storeFromMatches } from "@enterprised/commerce";
import type { MetaFunction } from "react-router";
import { Reveal, ScrollWords, Words, Zoom } from "../components/animate";
import { Process } from "../components/home/process";
import { Testimonials } from "../components/home/testimonials";
import { PageHead } from "../components/page-head";
import { meta as pageMeta } from "../components/ui";
import { useSite } from "../lib/site";

export const meta: MetaFunction = ({ matches }) => {
	const s = storeFromMatches(matches);
	return pageMeta(`About · ${s.name}`, s.portfolio?.about?.lead ?? s.tagline ?? s.name);
};

export default function About() {
	const { store, p } = useSite();
	const a = p.about ?? {};
	const rows = [
		...(a.experience ?? []).map((e) => ({ group: "Experience", a: e.period, b: e.title, c: e.place ?? "" })),
		...(a.tools ?? []).map((t) => ({ group: "Tools", a: t.name, b: t.tools, c: t.note ?? "" })),
	];
	return (
		<>
			<PageHead label="About" title={`About ${store.name}.`} lead={a.lead ?? store.tagline} />
			<div className="container-page mt-14 grid gap-10 pb-20 md:mt-20 md:pb-28 lg:grid-cols-[1fr_1.3fr] lg:gap-20">
				{a.image && <Reveal><Zoom src={a.image} alt={a.imageAlt ?? ""} className="aspect-[4/5] bg-mist" /></Reveal>}
				<div className="grid content-start gap-8">
					{p.aboutHeading && <ScrollWords text={p.aboutHeading} className="text-heading" />}
					{(a.paragraphs ?? []).map((t, i) => <Reveal key={i}><p className="text-body text-muted md:text-[17px] md:leading-[1.45]">{t}</p></Reveal>)}
					{(p.stats ?? []).length > 0 && (
						<Reveal className="mt-4 grid grid-cols-2 gap-6 md:grid-cols-4">
							{p.stats!.map((s) => (
								<div key={s.label} className="border-t border-black pt-3">
									<p className="font-num text-[36px] leading-none font-semibold tracking-[-0.05em]">{s.value}</p>
									<p className="mt-2 text-[12px] font-semibold tracking-[-0.02em] text-faint uppercase">{s.label}</p>
								</div>
							))}
						</Reveal>
					)}
				</div>
			</div>
			{rows.length > 0 && (
				<section className="container-page pb-20 md:pb-28">
					{["Experience", "Tools"].map((g) => rows.some((r) => r.group === g) && (
						<div key={g} className="mt-10 first:mt-0">
							<Words text={`${g}.`} className="text-display" />
							<div className="mt-8">
								{rows.filter((r) => r.group === g).map((r) => (
									<Reveal key={r.a + r.b}>
										<div className="grid gap-1 border-b border-black/10 py-5 md:grid-cols-[1fr_2fr_1fr] md:items-baseline md:gap-6">
											<p className="text-[12px] font-semibold tracking-[-0.02em] text-faint uppercase md:text-[14px]">{r.a}</p>
											<h3 className="text-[22px] font-semibold tracking-[-0.04em] md:text-[26px]">{r.b}</h3>
											<p className="text-body text-muted md:text-right">{r.c}</p>
										</div>
									</Reveal>
								))}
							</div>
						</div>
					))}
				</section>
			)}
			<Process heading="How a project runs." />
			<Testimonials />
		</>
	);
}
