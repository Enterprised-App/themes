import { storeFromMatches } from "@enterprised/commerce";
import type { MetaFunction } from "react-router";
import { Reveal } from "../components/animate";
import { AboutBand } from "../components/home/about";
import { PageHead } from "../components/page-head";
import { meta as pageMeta, RowHead } from "../components/ui";
import { useSite } from "../lib/site";

export const meta: MetaFunction = ({ matches }) => {
	const s = storeFromMatches(matches);
	return pageMeta(`About · ${s.name}`, s.portfolio?.about?.lead ?? s.tagline ?? s.name);
};

function Rows({ title, rows }: { title: string; rows: [string, string, string][] }) {
	return (
		<section aria-label={title}>
			<RowHead label={title} note={`(${String(rows.length).padStart(2, "0")})`} />
			{rows.map(([a, b, c], i) => (
				<Reveal key={a + b} delay={i * 0.04} className="cell grid gap-1 border-b border-rule py-6 md:grid-cols-[0.6fr_1.4fr_1fr] md:items-baseline md:gap-6">
					<p className="text-mono">{a}</p>
					<h3 className="text-title">{b}</h3>
					<p className="text-body md:text-right">{c}</p>
				</Reveal>
			))}
		</section>
	);
}

export default function About() {
	const { store, p } = useSite();
	const a = p.about ?? {};
	const steps = p.process ?? a.steps?.map((s) => ({ title: s.title, text: s.text, duration: undefined })) ?? [];
	return (
		<>
			<PageHead title={`About ${store.name}`} left={a.lead ?? p.role} right={p.label} />
			<AboutBand />
			{(a.paragraphs ?? []).length > 0 && (
				<section className="cell grid gap-6 border-b border-rule py-14 md:py-20 lg:grid-cols-[0.4fr_1fr]">
					<p className="serif text-[22px] italic">In short/</p>
					<div className="grid max-w-[720px] gap-5">{a.paragraphs!.map((t, i) => <Reveal key={i}><p className="text-[17px] leading-[1.6] text-ash">{t}</p></Reveal>)}</div>
				</section>
			)}
			{(a.experience ?? []).length > 0 && <Rows title="Experience" rows={a.experience!.map((e) => [e.period, e.title, e.place ?? ""])} />}
			{(a.tools ?? []).length > 0 && <Rows title="Disciplines" rows={a.tools!.map((t) => [t.name, t.tools, t.note ?? ""])} />}
			{steps.length > 0 && (
				<section aria-label="How I work">
					<RowHead label="How I work" note={`(${String(steps.length).padStart(2, "0")})`} />
					<div className="grid border-b border-rule md:grid-cols-2 lg:grid-cols-4">
						{steps.slice(0, 4).map((s, i) => (
							<Reveal key={s.title} delay={i * 0.06} className={`cell py-10 ${i ? "border-t border-rule md:border-t-0" : ""} ${i % 2 ? "md:border-l" : ""} ${i === 2 ? "md:border-t lg:border-t-0 lg:border-l" : ""} ${i === 3 ? "md:border-t lg:border-t-0" : ""}`}>
								<p className="text-mono">{String(i + 1).padStart(2, "0")}{s.duration ? ` — ${s.duration}` : ""}</p>
								<h3 className="text-title mt-6">{s.title}</h3>
								<p className="text-body mt-4">{s.text}</p>
							</Reveal>
						))}
					</div>
				</section>
			)}
			{(p.testimonials ?? []).length > 0 && (
				<section aria-label="Kind words">
					<RowHead label="Kind words" />
					<div className="grid border-b border-rule md:grid-cols-2">
						{p.testimonials!.slice(0, 4).map((t, i) => (
							<Reveal key={t.name} className={`cell py-10 md:py-14 ${i ? "border-t border-rule" : ""} ${i === 1 ? "md:border-t-0 md:border-l" : ""} ${i === 3 ? "md:border-l" : ""}`}>
								<blockquote className="text-statement text-[24px] md:text-[28px]">“{t.quote}”</blockquote>
								<p className="text-mono mt-8">{t.name}{t.role ? ` — ${t.role}` : ""}</p>
							</Reveal>
						))}
					</div>
				</section>
			)}
		</>
	);
}
