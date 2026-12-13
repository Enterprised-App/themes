import { motion, AnimatePresence, useScroll, useTransform } from "motion/react";
import { useRef, useState } from "react";
import { Link } from "react-router";
import { date, useSite } from "../../lib/site";
import { Converge, Flip, Reveal, Words, Zoom } from "../animate";
import { Button } from "../ui";

/** Questions that open one at a time, with a picture and a contact button beside them. */
export function Faq() {
	const { store, p } = useSite();
	const faqs = store.faqs ?? [];
	const [open, setOpen] = useState(0);
	if (!faqs.length) return null;
	return (
		<section className="container-page py-20 md:py-28 lg:py-32">
			<Words text="Your questions, answered." className="text-display max-w-[640px]" />
			<Reveal delay={0.2}><p className="text-lead mt-5">A quick rundown of how we work and what to expect.</p></Reveal>
			<div className="mt-12 grid gap-12 md:mt-16 lg:grid-cols-[1fr_340px] lg:gap-20">
				<div>
					{faqs.map((f, i) => {
						const on = open === i;
						return (
							<Reveal key={f.q} delay={i * 0.06} className="border-b border-black/10">
								<button type="button" onClick={() => setOpen(on ? -1 : i)} aria-expanded={on} className="flex w-full cursor-pointer items-center justify-between gap-6 py-5 text-left md:py-6">
									<span className="text-[19px] leading-[1.3] font-semibold tracking-[-0.04em] md:text-[22px]">{f.q}</span>
									<span className="relative size-4 shrink-0" aria-hidden="true">
										<span className={`absolute top-1/2 left-0 h-[1.5px] w-4 bg-ink transition-transform duration-300 ${on ? "rotate-45" : ""}`} />
										<span className={`absolute top-1/2 left-0 h-[1.5px] w-4 bg-ink transition-transform duration-300 ${on ? "-rotate-45" : "rotate-90"}`} />
									</span>
								</button>
								<AnimatePresence initial={false}>
									{on && (
										<motion.div className="overflow-hidden" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}>
											<p className="text-body max-w-[560px] pb-6 text-muted md:text-[16px]">{f.a}</p>
										</motion.div>
									)}
								</AnimatePresence>
							</Reveal>
						);
					})}
				</div>
				<Reveal delay={0.15} className="lg:pt-1">
					{p.about?.image && <Zoom src={p.about.image} alt={p.about.imageAlt ?? ""} className="aspect-square" />}
					<p className="text-lead mt-5">Still looking for answers or need a good chat?</p>
					<div className="mt-5"><Button to="/contact">Contact us</Button></div>
				</Reveal>
			</div>
		</section>
	);
}

/** Three latest posts as tall picture cards. */
export function Journal() {
	const { store } = useSite();
	const posts = [...(store.posts ?? [])].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3);
	if (!posts.length) return null;
	return (
		<section className="container-page pb-20 md:pb-28 lg:pb-32">
			<div className="text-center">
				<Words text="From the studio." className="text-display" />
				<Reveal delay={0.2}><p className="text-lead mx-auto mt-5 max-w-[420px]">Essays, notes and perspectives on brand, design and the craft of telling better stories.</p></Reveal>
			</div>
			<div className="mt-12 grid gap-6 md:mt-16 md:grid-cols-3 md:gap-5">
				{posts.map((p, i) => (
					<Flip key={p.slug} delay={i * 0.1}>
						<Link to={`/blog/${p.slug}`} className="group block">
							<div className="relative aspect-square overflow-hidden bg-mist">
								{p.image && <img src={p.image} alt="" loading="lazy" decoding="async" className="size-full object-cover transition-transform duration-[1.2s] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105" />}
								<p className="absolute top-4 left-4 flex items-center gap-2 text-[12px] font-semibold tracking-[-0.02em] text-paper uppercase mix-blend-difference">
									{p.tags?.[0] && <><span>{p.tags[0]}</span><span className="size-1 rounded-full bg-current opacity-60" /></>}
									<time dateTime={p.date}>{date(p.date)}</time>
								</p>
							</div>
							<h3 className="text-title mt-4 px-1 md:text-[22px] lg:text-[24px]">{p.title}</h3>
						</Link>
					</Flip>
				))}
			</div>
			<div className="mt-12 flex justify-center"><Button to="/blog" look="outlineDark">Read more</Button></div>
		</section>
	);
}

/** Black closing band: a picture grows as you scroll, a giant serif line runs across it. */
export function Closing() {
	const { p } = useSite();
	const ref = useRef<HTMLElement>(null);
	const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "center center"] });
	const scale = useTransform(scrollYProgress, [0, 1], [0.55, 1]);
	const stats = (p.stats ?? []).slice(0, 4);
	const L = "left-5 md:left-8 lg:left-10", R = "right-5 text-right md:right-8 lg:right-10";
	const corner = [`top-8 ${L}`, `top-8 ${R}`, `bottom-8 ${L}`, `bottom-8 ${R}`];
	const words = (p.contact?.heading ?? "Great Work Starts Here").split(" ");
	const half = Math.ceil(words.length / 2);
	return (
		<section ref={ref} className="relative overflow-hidden bg-ink py-28 text-paper md:py-36">
			<div className="container-page relative">
				{stats.map((s, i) => <p key={s.label} className={`absolute hidden text-[13px] font-semibold tracking-[-0.02em] text-white/60 uppercase md:block ${corner[i]}`}>{s.value} {s.label}</p>)}
				<div className="relative flex flex-col items-center py-10">
					{p.about?.image && (
						<motion.div style={{ scale }} className="aspect-square w-[70vw] max-w-[520px] overflow-hidden will-change-transform md:w-[38vw]">
							<img src={p.about.image} alt="" loading="lazy" decoding="async" className="size-full object-cover" />
						</motion.div>
					)}
					<h2 className="serif absolute inset-x-0 top-1/2 -translate-y-1/2 text-center text-[14vw] leading-[0.95] font-semibold tracking-[-0.05em] whitespace-nowrap md:text-[9.5vw]">
						<Converge target={ref} left={words.slice(0, half).join(" ")} right={words.slice(half).join(" ")} />
					</h2>
				</div>
				<div className="mt-6 flex justify-center"><Button to="/contact" look="outline">Start a project</Button></div>
			</div>
		</section>
	);
}
