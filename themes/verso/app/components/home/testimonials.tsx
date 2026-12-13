import { motion, useScroll, useTransform, type MotionValue } from "motion/react";
import { useRef } from "react";
import { useSite } from "../../lib/site";
import { initials } from "../ui";

type T = { quote: string; name: string; role?: string; image?: string };
const tints = ["#ffffff", "#ededed", "#ffffff", "#f5f5f5"];

function Card({ t, i, n, progress }: { t: T; i: number; n: number; progress: MotionValue<number> }) {
	// `at` runs from i (this card is next to go) down through 0 (on top) to -1 (thrown off).
	const at = useTransform(progress, (v) => i - v * (n - 0.001));
	const last = i === n - 1;
	const side = i % 2 ? -1 : 1;
	// Waiting cards sit behind, a little smaller and higher; the top card leaves up and sideways, tilting.
	const y = useTransform(at, (d) => (d >= 0 ? `${-d * 32}px` : last ? "0px" : `${d * 110}vh`));
	const x = useTransform(at, (d) => (d >= 0 || last ? 0 : -d * side * 45));
	const rotate = useTransform(at, (d) => (d >= 0 || last ? 0 : -d * side * 8));
	const scale = useTransform(at, (d) => (d >= 0 ? Math.max(0.8, 1 - d * 0.05) : 1));
	return (
		<motion.figure style={{ y, x, rotate, scale, zIndex: n - i, backgroundColor: tints[i % tints.length] }} className="absolute inset-x-0 mx-auto flex h-[440px] w-[90vw] max-w-[1050px] origin-bottom flex-col justify-between p-6 text-ink shadow-[0_30px_60px_-30px_rgba(0,0,0,0.6)] will-change-transform md:h-[480px] md:w-[62vw] md:p-9">
			<blockquote className="text-[22px] leading-[1.3] font-semibold tracking-[-0.04em] md:text-[30px]">{t.quote}</blockquote>
			<figcaption className="flex items-end justify-between gap-6">
				<div>
					<p className="serif text-[20px] font-medium tracking-[-0.03em] md:text-[22px]">{t.name}</p>
					{t.role && <p className="text-body mt-1 text-muted">{t.role}</p>}
				</div>
				{t.image ? <img src={t.image} alt={t.name} loading="lazy" className="size-20 object-cover md:size-28" /> : <span className="grid size-20 place-items-center bg-mist serif text-[28px] md:size-28">{initials(t.name)}</span>}
			</figcaption>
		</motion.figure>
	);
}

/** Black band: client quotes in a stack. Scrolling throws each card off the top, tilting as it goes. */
export function Testimonials() {
	const { p, projects } = useSite();
	const items = p.testimonials ?? [];
	const ref = useRef<HTMLElement>(null);
	const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
	if (!items.length) return null;
	const tags = projects.slice(0, 3).map((x) => x.category).filter(Boolean);
	return (
		<section ref={ref} aria-label="Testimonials" className="relative bg-ink" style={{ height: `${100 + items.length * 70}vh` }}>
			<div className="sticky top-0 flex h-svh flex-col justify-center overflow-hidden">
				<h2 className="sr-only">What clients say</h2>
				<div className="relative mt-16 h-[480px] md:h-[520px]">
					{items.map((t, i) => <Card key={t.name} t={t} i={i} n={items.length} progress={scrollYProgress} />)}
				</div>
				<div className="container-page absolute inset-x-0 bottom-20 flex justify-between gap-6 text-[12px] font-semibold tracking-[-0.02em] text-paper uppercase md:bottom-8 md:text-[14px]">
					<p>Hear from our clients</p>
					<div className="hidden text-right md:block">{tags.map((c) => <p key={c}>A {c} project</p>)}</div>
				</div>
			</div>
		</section>
	);
}
