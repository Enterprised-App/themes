import { useSite } from "../../lib/site";
import { cascade, CountUp, Reveal, TypeOn, Wipe } from "../animate";
import { RowHead } from "../ui";

/** Portrait on the left; a serif introduction and big counted numbers on the right. */
export function AboutBand() {
	const { store, p } = useSite();
	const a = p.about ?? {};
	const stats = (p.stats ?? []).slice(0, 3);
	if (!p.aboutText && !a.image) return null;
	return (
		<section aria-label="About">
			<RowHead label="About" note={p.role} />
			<div className="grid border-b border-rule lg:grid-cols-[0.55fr_1fr]">
				<div className="cell py-10 md:py-14 lg:border-r lg:border-rule">
					{a.image && <Wipe className="aspect-[19/20] w-full max-w-[400px] bg-[#1a1917]"><img src={a.image} alt={a.imageAlt ?? ""} className="size-full object-cover grayscale" /></Wipe>}
					<p className="text-mono mt-4">{store.name}</p>
				</div>
				<div className="cell flex flex-col justify-between gap-14 py-10 md:py-14">
					{p.aboutText && <TypeOn text={p.aboutText} className="text-statement max-w-[820px]" />}
					{stats.length > 0 && (
						<div className="grid grid-cols-3 gap-4 md:px-5">
							{stats.map((s, i) => (
								<Reveal key={s.label} delay={cascade[i]} y={12}>
									<CountUp value={s.value} delay={cascade[i]} className="serif block text-[52px] leading-[0.8] tracking-[-0.04em] md:text-[72px] lg:text-[88px]" />
									<p className="text-mono mt-4">{s.label}</p>
								</Reveal>
							))}
						</div>
					)}
				</div>
			</div>
		</section>
	);
}
